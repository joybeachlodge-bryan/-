import React from 'react';
import { LayoutDashboard, Kanban, Users, Settings, PieChart, Layers } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: '仪表盘' },
    { id: 'kanban', icon: Kanban, label: '看板' },
    { id: 'projects', icon: Layers, label: '项目' },
    { id: 'team', icon: Users, label: '团队' },
    { id: 'analytics', icon: PieChart, label: '分析' },
    { id: 'settings', icon: Settings, label: '设置' },
  ];

  return (
    <div className="w-64 bg-sidebar text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 shadow-2xl z-50">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-lg">N</span>
        </div>
        <span className="text-white font-bold text-xl tracking-tight">Nexus</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
              activeTab === item.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} className={`${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-3 p-2 rounded-lg bg-slate-800/50 border border-slate-700">
          <img
            src="https://picsum.photos/100/100"
            alt="User"
            className="w-10 h-10 rounded-full border-2 border-indigo-500"
          />
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">Alex Morgan</span>
            <span className="text-xs text-slate-400">高级工程师</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;