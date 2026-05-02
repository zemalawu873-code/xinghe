import React, { useState } from 'react';
import { Settings2, HardDrive, RefreshCw, Activity, Server, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SystemLogs() {
  const [activeTab, setActiveTab] = useState<'config' | 'logs'>('logs');
  const [clearingCache, setClearingCache] = useState(false);

  const handleClearCache = () => {
    setClearingCache(true);
    setTimeout(() => {
      setClearingCache(false);
      alert('系统缓存已清理完成');
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">系统配置与日志</h1>
          <p className="text-slate-500 mt-1 text-sm">管理系统全局参数、缓存，并查看管理端详细的操作审计记录。</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('logs')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all",
              activeTab === 'logs' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            操作日志
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={cn(
              "px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all",
              activeTab === 'config' ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            系统设置
          </button>
        </div>
      </div>

      {activeTab === 'config' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Settings2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">全局提示词设置 (System Prompt)</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1">默认助手的角色设定</label>
                <textarea 
                  className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-3 text-[13px] text-slate-800 focus:outline-none focus:border-blue-500"
                  defaultValue="你是一位资深的高考报考指导专家，非常了解各个高校的招生政策、分数线情况。你需要耐心解答考生的疑问，并且基于本校数据进行客观准确的回复。"
                />
              </div>
              <div className="flex justify-end">
                <button className="px-5 py-2 bg-slate-900 text-white rounded-lg text-[13px] font-semibold hover:bg-slate-800 transition-colors">
                  保存设定
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <HardDrive className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">数据库与缓存维护</h2>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <div className="text-[14px] font-semibold text-slate-800">检索缓存加速</div>
                  <div className="text-[12px] text-slate-500 mt-0.5">当前占用: 42.5 MB. 清理后可重新获取最新结构化数据。</div>
                </div>
                <button 
                  onClick={handleClearCache}
                  disabled={clearingCache}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={cn("w-4 h-4", clearingCache && "animate-spin")} />
                  {clearingCache ? '清理中...' : '清理缓存'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-600 mb-2">
                    <Server className="w-4 h-4 text-emerald-500" />
                    主数据库状态
                  </div>
                  <div className="text-xl font-bold text-slate-800">健康</div>
                  <div className="text-[11px] text-slate-500 mt-1">延迟: 12ms</div>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-600 mb-2">
                    <Activity className="w-4 h-4 text-blue-500" />
                    接口可用率
                  </div>
                  <div className="text-xl font-bold text-slate-800">99.98%</div>
                  <div className="text-[11px] text-slate-500 mt-1">最近1小时</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <h2 className="font-semibold text-[15px] text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-500" />
              管理端操作记录
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px] text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-4 font-semibold w-48">操作时间</th>
                  <th className="p-4 font-semibold w-24">操作人</th>
                  <th className="p-4 font-semibold w-48">IP地址</th>
                  <th className="p-4 font-semibold">日志详情</th>
                  <th className="p-4 font-semibold text-right">状态</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { time: '10分钟前', user: 'Admin', ip: '192.168.1.104', detail: '更新了知识库文件 knowledge.json', status: 'success' },
                  { time: '2小时前', user: 'Admin', ip: '192.168.1.104', detail: '删除了招生数据看板模块【实时数据监控】', status: 'success' },
                  { time: '5小时前', user: 'System', ip: '127.0.0.1', detail: '执行自动定时备份 (ScoresDB_bak.json)', status: 'success' },
                  { time: '1天前', user: 'Admin', ip: '110.22.45.18', detail: '尝试登录控制台，引发密码错误警告', status: 'warning' },
                  { time: '1天前', user: 'Admin', ip: '110.22.45.18', detail: '导入 2023_score_batch.xlsx 文件 (2,450条)', status: 'success' },
                  { time: '3天前', user: 'System', ip: '127.0.0.1', detail: 'API 接口探测超时 (SearchRoute)', status: 'error' }
                ].map((log, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0">
                    <td className="p-4 text-slate-500">{log.time}</td>
                    <td className="p-4 font-semibold text-slate-700">{log.user}</td>
                    <td className="p-4 font-mono text-slate-500 text-[12px]">{log.ip}</td>
                    <td className="p-4 text-slate-700">{log.detail}</td>
                    <td className="p-4 text-right">
                      {log.status === 'success' && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md"><CheckCircle2 className="w-3.5 h-3.5" /> 成功</span>}
                      {log.status === 'warning' && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-md"><AlertCircle className="w-3.5 h-3.5" /> 警告</span>}
                      {log.status === 'error' && <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-md"><AlertCircle className="w-3.5 h-3.5" /> 异常</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
