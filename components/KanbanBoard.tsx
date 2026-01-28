import React, { useState } from 'react';
import { Plus, MoreHorizontal, Sparkles, MessageSquare, Paperclip, Calendar, MoveRight, X, User, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { Task, Status, Priority, ColumnType } from '../types';
import { generateTasksFromGoal, summarizeProjectState } from '../services/geminiService';

const COLUMNS: ColumnType[] = [
  { id: 'todo', title: '待办', color: 'bg-slate-500' },
  { id: 'in-progress', title: '进行中', color: 'bg-blue-500' },
  { id: 'review', title: '审核中', color: 'bg-amber-500' },
  { id: 'done', title: '已完成', color: 'bg-emerald-500' },
];

const MOCK_TASKS: Task[] = [
  { id: '1', title: '设计系统审计', description: '审查当前的配色方案和排版系统。', status: 'todo', priority: 'high', tags: ['设计', '核心'] },
  { id: '2', title: 'API 集成', description: '连接到新的支付网关。', status: 'in-progress', priority: 'high', tags: ['后端', 'API'] },
  { id: '3', title: '更新文档', description: '在文档中反映最新的 API 变更。', status: 'review', priority: 'medium', tags: ['文档'] },
  { id: '4', title: '设置 CI/CD', description: '配置 GitHub Actions 进行自动化测试。', status: 'done', priority: 'medium', tags: ['运维'] },
];

const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const config = {
    low: { 
      styles: 'bg-slate-50 text-slate-600 border-slate-200', 
      icon: ArrowDown, 
      label: '低' 
    },
    medium: { 
      styles: 'bg-amber-50 text-amber-600 border-amber-200', 
      icon: Minus, 
      label: '中' 
    },
    high: { 
      styles: 'bg-rose-50 text-rose-600 border-rose-200', 
      icon: ArrowUp, 
      label: '高' 
    },
  };
  
  const { styles, icon: Icon, label } = config[priority];
  
  return (
    <div className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold uppercase tracking-wide ${styles}`}>
      <Icon size={10} strokeWidth={3} />
      <span>{label}</span>
    </div>
  );
};

const KanbanBoard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  const [genGoal, setGenGoal] = useState('');
  const [projectSummary, setProjectSummary] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  
  // Edit Modal State
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTag, setNewTag] = useState('');

  const moveTask = (taskId: string, newStatus: Status) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleDelete = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (editingTask?.id === taskId) setEditingTask(null);
  };

  const handleGenerateTasks = async () => {
    if (!genGoal.trim()) return;
    setIsGenerating(true);
    const newTasks = await generateTasksFromGoal(genGoal);
    const fullTasks = newTasks.map(t => ({
       id: crypto.randomUUID(),
       title: t.title || '无标题',
       description: t.description || '',
       status: 'todo' as Status,
       priority: (t.priority || 'medium') as Priority,
       tags: t.tags || [],
    }));
    
    setTasks(prev => [...prev, ...fullTasks]);
    setIsGenerating(false);
    setShowGenModal(false);
    setGenGoal('');
  };

  const handleSummarize = async () => {
    setIsGenerating(true);
    const summary = await summarizeProjectState(tasks);
    setProjectSummary(summary);
    setIsGenerating(false);
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    // Ensure the drag image is set by the browser before we potentially re-render
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnColumn = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    if (!draggedTaskId) return;

    const newTasks = [...tasks];
    const taskIndex = newTasks.findIndex(t => t.id === draggedTaskId);
    if (taskIndex === -1) return;

    const [draggedTask] = newTasks.splice(taskIndex, 1);
    draggedTask.status = status;
    newTasks.push(draggedTask); 
    
    setTasks(newTasks);
    setDraggedTaskId(null);
  };

  const handleDropOnTask = (e: React.DragEvent, targetTaskId: string) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (!draggedTaskId || draggedTaskId === targetTaskId) return;

    const newTasks = [...tasks];
    const draggedIndex = newTasks.findIndex(t => t.id === draggedTaskId);
    if (draggedIndex === -1) return;

    const [draggedTask] = newTasks.splice(draggedIndex, 1);
    const targetIndex = newTasks.findIndex(t => t.id === targetTaskId);
    
    if (targetIndex === -1) {
       newTasks.push(draggedTask);
    } else {
       draggedTask.status = newTasks[targetIndex].status;
       newTasks.splice(targetIndex, 0, draggedTask);
    }

    setTasks(newTasks);
    setDraggedTaskId(null);
  };

  // Edit Handlers
  const handleSaveTask = () => {
    if (!editingTask) return;
    setTasks(prev => prev.map(t => t.id === editingTask.id ? editingTask : t));
    setEditingTask(null);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim() && editingTask) {
        e.preventDefault();
        if (!editingTask.tags.includes(newTag.trim())) {
            setEditingTask({
                ...editingTask,
                tags: [...editingTask.tags, newTag.trim()]
            });
        }
        setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
      if (editingTask) {
          setEditingTask({
              ...editingTask,
              tags: editingTask.tags.filter(t => t !== tagToRemove)
          });
      }
  };

  const getPriorityBorderClass = (priority: Priority) => {
      switch(priority) {
          case 'high': return 'border-l-rose-500';
          case 'medium': return 'border-l-amber-500';
          case 'low': return 'border-l-slate-400';
          default: return 'border-l-slate-200';
      }
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col">
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">项目看板</h1>
          <p className="text-slate-500">管理任务并追踪进度。</p>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={handleSummarize}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors"
          >
            <Sparkles size={16} className={isGenerating ? "animate-pulse text-indigo-500" : "text-indigo-500"} />
            {isGenerating ? '思考中...' : 'AI 总结'}
          </button>
          <button 
            onClick={() => setShowGenModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors shadow-sm"
          >
            <Plus size={16} />
            生成任务
          </button>
        </div>
      </div>

      {projectSummary && (
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg mb-6 flex items-start gap-3">
             <Sparkles className="text-indigo-600 mt-1 flex-shrink-0" size={20}/>
             <div>
                <h4 className="font-semibold text-indigo-900 text-sm mb-1">AI 执行摘要</h4>
                <p className="text-indigo-800 text-sm leading-relaxed">{projectSummary}</p>
                <button onClick={() => setProjectSummary(null)} className="text-xs text-indigo-500 hover:text-indigo-700 mt-2 font-medium">关闭</button>
             </div>
        </div>
      )}

      {/* Kanban Columns */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 h-full min-w-[1000px]">
          {COLUMNS.map(col => (
            <div 
              key={col.id} 
              className="flex-1 flex flex-col min-w-[280px] bg-slate-100/50 rounded-xl border border-slate-200/60"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDropOnColumn(e, col.id)}
            >
              {/* Column Header */}
              <div className="p-4 flex items-center justify-between border-b border-slate-200/60 bg-slate-50/50 rounded-t-xl backdrop-blur-sm sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${col.color}`} />
                  <h3 className="font-semibold text-slate-700">{col.title}</h3>
                  <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-medium">
                    {tasks.filter(t => t.status === col.id).length}
                  </span>
                </div>
                <button className="text-slate-400 hover:text-slate-600">
                  <MoreHorizontal size={18} />
                </button>
              </div>

              {/* Column Body */}
              <div className="p-3 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                {tasks.filter(t => t.status === col.id).map(task => (
                  <div 
                    key={task.id} 
                    draggable
                    onClick={() => setEditingTask(task)}
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDropOnTask(e, task.id)}
                    className={`group p-4 rounded-lg transition-all cursor-move relative border-l-[3px] ${
                        draggedTaskId === task.id 
                        ? 'bg-indigo-50 border-2 border-dashed border-indigo-400 opacity-60 shadow-none' 
                        : `bg-white shadow-sm border-y border-r border-slate-200 hover:shadow-md ${getPriorityBorderClass(task.priority)}`
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                       <PriorityBadge priority={task.priority} />
                       <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          {col.id !== 'done' && (
                             <button 
                               onClick={(e) => {
                                  e.stopPropagation();
                                  const nextStatus = COLUMNS[COLUMNS.findIndex(c => c.id === col.id) + 1]?.id;
                                  if(nextStatus) moveTask(task.id, nextStatus);
                               }}
                               className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600"
                               title="下一阶段"
                             >
                                <MoveRight size={14} />
                             </button>
                          )}
                          <button 
                             onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(task.id);
                             }}
                             className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-500"
                             title="删除"
                          >
                            <span className="text-xs font-bold px-1">✕</span>
                          </button>
                       </div>
                    </div>
                    <h4 className="font-medium text-slate-800 mb-1 pointer-events-none select-none">{task.title}</h4>
                    <p className="text-slate-500 text-xs line-clamp-2 mb-3 leading-relaxed pointer-events-none select-none">{task.description}</p>
                    
                    <div className="flex flex-wrap gap-1 mb-3 pointer-events-none">
                        {task.tags.map(tag => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200">{tag}</span>
                        ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-50 pointer-events-none">
                        <div className="flex -space-x-2">
                             <img className="w-6 h-6 rounded-full border-2 border-white" src={`https://picsum.photos/seed/${task.id}/30/30`} alt="Avatar" />
                        </div>
                        <div className="flex items-center gap-3 text-slate-400 text-xs">
                             {task.dueDate && (
                                <div className="flex items-center gap-1 text-slate-500">
                                    <Calendar size={12} />
                                    <span>{new Date(task.dueDate).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric'})}</span>
                                </div>
                             )}
                             {!task.dueDate && (
                                <div className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    <span>未排期</span>
                                </div>
                             )}
                        </div>
                    </div>
                  </div>
                ))}
                
                {/* Add Button per column */}
                <button 
                  onClick={() => setShowGenModal(true)}
                  className="w-full py-2 border border-dashed border-slate-300 rounded-lg text-slate-400 text-sm font-medium hover:bg-slate-50 hover:border-slate-400 hover:text-slate-600 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={16}/> 添加任务
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Generate Tasks Modal */}
      {showGenModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl transform transition-all scale-100">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                         <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <Sparkles size={20} />
                         </div>
                         <h2 className="text-xl font-bold text-slate-800">AI 任务生成器</h2>
                    </div>
                    <button onClick={() => setShowGenModal(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>
                
                <p className="text-slate-600 mb-4 text-sm">
                    描述您的项目目标，Gemini 将为您分解为看板上的具体任务。
                </p>

                <textarea
                    className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-slate-700 bg-slate-50"
                    rows={4}
                    placeholder="例如：下周五前发布新的营销落地页..."
                    value={genGoal}
                    onChange={(e) => setGenGoal(e.target.value)}
                />

                <div className="flex justify-end gap-3 mt-6">
                    <button 
                        onClick={() => setShowGenModal(false)}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium text-sm"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleGenerateTasks}
                        disabled={isGenerating || !genGoal.trim()}
                        className={`px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm shadow-sm hover:bg-indigo-700 flex items-center gap-2 ${isGenerating ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                        {isGenerating && <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>}
                        {isGenerating ? '生成中...' : '生成计划'}
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl transform transition-all scale-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-start mb-6">
                    <h2 className="text-xl font-bold text-slate-800">编辑任务</h2>
                    <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">标题</label>
                        <input 
                            type="text" 
                            value={editingTask.title}
                            onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800 font-medium"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Status */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">状态</label>
                            <select 
                                value={editingTask.status}
                                onChange={(e) => setEditingTask({...editingTask, status: e.target.value as Status})}
                                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-600 bg-white"
                            >
                                {COLUMNS.map(col => (
                                    <option key={col.id} value={col.id}>{col.title}</option>
                                ))}
                            </select>
                        </div>
                         {/* Priority */}
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">优先级</label>
                            <select 
                                value={editingTask.priority}
                                onChange={(e) => setEditingTask({...editingTask, priority: e.target.value as Priority})}
                                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-600 bg-white"
                            >
                                <option value="low">低</option>
                                <option value="medium">中</option>
                                <option value="high">高</option>
                            </select>
                        </div>
                    </div>

                     {/* Date and Assignee Row */}
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">截止日期</label>
                            <input 
                                type="date" 
                                value={editingTask.dueDate ? editingTask.dueDate.split('T')[0] : ''}
                                onChange={(e) => setEditingTask({...editingTask, dueDate: e.target.value})}
                                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-600"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">分配给</label>
                            <div className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-400">
                                <User size={16} />
                                <span className="text-sm">Alex Morgan (默认)</span>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
                        <textarea 
                            rows={4}
                            value={editingTask.description}
                            onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-600 resize-none"
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">标签</label>
                        <div className="flex flex-wrap gap-2 mb-2">
                            {editingTask.tags.map(tag => (
                                <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 rounded-md text-sm border border-indigo-100">
                                    {tag}
                                    <button onClick={() => handleRemoveTag(tag)} className="hover:text-indigo-800">
                                        <X size={12} />
                                    </button>
                                </span>
                            ))}
                        </div>
                        <input 
                            type="text"
                            placeholder="输入标签并按回车添加..."
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            onKeyDown={handleAddTag}
                            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                    <button 
                        onClick={() => setEditingTask(null)}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium text-sm"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleSaveTask}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium text-sm shadow-sm hover:bg-indigo-700"
                    >
                        保存更改
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;