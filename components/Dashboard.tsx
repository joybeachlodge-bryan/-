import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import StatsCard from './StatsCard';
import { CheckCircle2, Clock, AlertCircle, PlayCircle, Layers } from 'lucide-react';

const data = [
  { name: '周一', completed: 4, added: 2 },
  { name: '周二', completed: 3, added: 5 },
  { name: '周三', completed: 7, added: 3 },
  { name: '周四', completed: 5, added: 4 },
  { name: '周五', completed: 8, added: 3 },
  { name: '周六', completed: 2, added: 1 },
  { name: '周日', completed: 1, added: 0 },
];

const productivityData = [
  { name: '设计', hours: 24 },
  { name: '开发', hours: 45 },
  { name: '会议', hours: 12 },
  { name: '评审', hours: 8 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">仪表盘</h1>
          <p className="text-slate-500">欢迎回来，这是今天的概况。</p>
        </div>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          下载报告
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="任务总数" 
          value="128" 
          trend="12%" 
          trendUp={true} 
          icon={Layers} 
          color="text-indigo-600 bg-indigo-50"
        />
        <StatsCard 
          title="进行中" 
          value="42" 
          trend="8%" 
          trendUp={true} 
          icon={PlayCircle} 
          color="text-blue-600 bg-blue-50"
        />
        <StatsCard 
          title="待审核" 
          value="15" 
          trend="2%" 
          trendUp={false} 
          icon={AlertCircle} 
          color="text-amber-600 bg-amber-50"
        />
        <StatsCard 
          title="已完成" 
          value="64" 
          trend="24%" 
          trendUp={true} 
          icon={CheckCircle2} 
          color="text-emerald-600 bg-emerald-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">任务速率</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAdded" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="completed" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" name="已完成" />
                <Area type="monotone" dataKey="added" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorAdded)" name="新增" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">时间分配</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={60} tick={{fill: '#475569', fontWeight: 500}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="hours" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;