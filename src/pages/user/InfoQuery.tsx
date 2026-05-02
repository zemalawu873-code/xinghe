import React, { useState, useEffect } from 'react';
import { Search, Download, Star, MapPin, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { PROVINCES } from '../../constants';

export default function InfoQuery() {
  const [province, setProvince] = useState('');
  const [subjectType, setSubjectType] = useState('理科');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [filterMajor, setFilterMajor] = useState('');
  const [filterYear, setFilterYear] = useState('');

  // Auto-fetch data on mount or when core filters change
  useEffect(() => {
    let url = `/api/scores?type=${subjectType}`;
    if (province) url += `&province=${province}`;
    
    setLoading(true);
    fetch(url)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, [province, subjectType]);

  const displayData = data.filter(d => 
    (!filterMajor || d.major.includes(filterMajor) || d.university.includes(filterMajor)) &&
    (!filterYear || d.year === filterYear)
  ).slice(0, 10);

  const totalFilteredCount = data.filter(d => 
    (!filterMajor || d.major.includes(filterMajor) || d.university.includes(filterMajor)) &&
    (!filterYear || d.year === filterYear)
  ).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">招生信息检索</h1>
          <p className="text-slate-500 mt-1 text-sm">查询各个高校在当前生源地的各专业招生分数要求。</p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
         <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
           <div className="flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
             </div>
             <div>
               <div className="font-semibold text-[15px] text-slate-800">生源地与科类</div>
               <div className="text-[13px] text-slate-500 mt-0.5">选择生源地和考试科类，实时检索高校录取数据</div>
             </div>
           </div>
           
           <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <select 
                value={province} 
                onChange={e => setProvince(e.target.value)}
                className="flex-1 lg:w-48 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[14px] text-slate-800 focus:outline-none focus:border-blue-500 w-full sm:w-auto"
              >
                <option value="">全部生源地 (全国)</option>
                {PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>

              <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1 w-full sm:w-auto">
                 {[
                   { id: '理科', label: '理科/物理类' },
                   { id: '文科', label: '文科/历史类' }
                 ].map(t => (
                   <button
                     key={t.id}
                     type="button"
                     onClick={() => setSubjectType(t.id)}
                     className={cn(
                       "flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap",
                       subjectType === t.id 
                         ? "bg-white text-blue-600 shadow-sm" 
                         : "text-slate-500 hover:text-slate-700"
                     )}
                   >
                     {t.label}
                   </button>
                 ))}
              </div>
           </div>
         </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="在结果中实时搜索高校或专业..." 
              value={filterMajor}
              onChange={e => setFilterMajor(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-blue-500 transition-all font-sans"
            />
          </div>
          
          <div className="flex items-center gap-3 text-sm text-slate-600">
            {province && <span className="font-medium mr-2">当前生源地: <span className="text-blue-600">{province}</span></span>}
            <select 
              value={filterYear}
              onChange={e => setFilterYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none"
            >
              <option value="">全部年份</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
            </select>
            <button className="flex items-center gap-2 border border-slate-200 bg-white shadow-sm rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-50 font-medium">
              <Download className="w-4 h-4" /> 导出
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px] text-left">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold">年份</th>
                <th className="p-4 font-semibold">高校名称</th>
                <th className="p-4 font-semibold">专业名称</th>
                <th className="p-4 font-semibold">最低分/位次</th>
                <th className="p-4 font-semibold text-right">关注</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 border-b border-slate-200">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-500 mb-2" />
                    正在检索各高校核心数据...
                  </td>
                </tr>
              ) : displayData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-slate-400 border-b border-slate-200">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                      <Search className="w-5 h-5 text-slate-300" />
                    </div>
                    未检索到符合条件的数据记录
                  </td>
                </tr>
              ) : (
                <>
                  {displayData.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-4 border-b border-slate-200 text-slate-800">{row.year}</td>
                      <td className="p-4 font-semibold border-b border-slate-200 text-slate-800">{row.university}</td>
                      <td className="p-4 border-b border-slate-200 text-slate-800 font-medium">{row.major}</td>
                      <td className="p-4 border-b border-slate-200 text-slate-800">
                        <div className="font-bold text-slate-800 text-[14px]">{row.minScore}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">省排位 #{row.rank}</div>
                      </td>
                      <td className="p-4 border-b border-slate-200 text-right">
                        <button className="text-slate-300 hover:text-yellow-500 transition-colors group-hover:text-slate-400" title="收藏">
                          <Star className="w-[18px] h-[18px]" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {totalFilteredCount > 10 && (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-[12px] text-slate-400 bg-slate-50 border-b border-slate-200">
                        ...为了系统流畅性，预览仅展示前 10 条匹配数据... (共检索到 {totalFilteredCount} 条)
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
