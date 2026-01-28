import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import KanbanBoard from './components/KanbanBoard';
import { Search, Bell, HelpCircle } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'kanban':
        return <KanbanBoard />;
      default:
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <div className="p-6 bg-slate-100 rounded-full mb-4">
                    <HelpCircle size={48} className="text-slate-300" />
                </div>
                <h2 className="text-xl font-semibold text-slate-600">敬请期待</h2>
                <p className="mt-2 text-sm">该模块正在开发中。</p>
            </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 flex flex-col h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center w-96">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="搜索任务、项目或团队成员..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-sm transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
             <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                <Bell size={20} />
                <span className="absolute top-1.5 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
             </button>
             <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
             <button className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">帮助与支持</button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;