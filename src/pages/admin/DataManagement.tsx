import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, Trash2, Database, Loader2, CheckCircle2, Search } from 'lucide-react';
import * as XLSX from 'xlsx';
import { cn } from '../../lib/utils';

export default function DataManagement() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStats, setUploadStats] = useState<{ filename: string, count: number, province: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/scores');
      const d = await res.json();
      setData(d);
      setSelectedIds([]); // Clear selection on refresh
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = data.filter(item => {
    const matchesSearch = item.university.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.major.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvince = provinceFilter === '' || item.province === provinceFilter;
    return matchesSearch && matchesProvince;
  });

  const provinces = Array.from(new Set(data.map(d => d.province)));

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`确定要删除选中的 ${selectedIds.length} 条记录吗？`)) return;

    try {
      const res = await fetch('/api/scores/batch-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds })
      });
      const result = await res.json();
      if (result.success) {
        fetchData();
      }
    } catch (err) {
      console.error("Batch delete failed:", err);
    }
  };

  const handleSingleDelete = async (id: any) => {
    if (!confirm('确定要删除此条记录吗？')) return;
    try {
      const res = await fetch('/api/scores/batch-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] })
      });
      const result = await res.json();
      if (result.success) {
        fetchData();
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const toggleSelectAll = () => {
    const currentFilteredIds = filteredData.map(d => d.id);
    const allSelected = currentFilteredIds.every(id => selectedIds.includes(id));

    if (allSelected && currentFilteredIds.length > 0) {
      setSelectedIds(prev => prev.filter(id => !currentFilteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...currentFilteredIds])));
    }
  };

  const toggleSelect = (id: any) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    // Extract province from filename (e.g. "北京.xlsx" -> "北京")
    const filenameParts = file.name.split('.');
    filenameParts.pop(); // remove extension
    const provinceFromFileName = filenameParts.join('.');
    
    setUploading(true);
    setUploadStats(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const dataBuffer = e.target?.result;
        const workbook = XLSX.read(dataBuffer, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        // Map expected columns to DB schema by normalizing keys
        const mappedData = rawData.map((rawRow: any) => {
          const row: Record<string, any> = {};
          Object.keys(rawRow).forEach(k => {
             row[k.trim()] = rawRow[k];
          });
          
          let rawType = row['选科'] || row['选考'] || row['科类'] || row['选课要求'] || row['选考要求'] || row['选科要求'] || row['科目类别'] || row['type'] || '综合';
          let normalizedType = rawType;
          if (rawType.toString().includes('物理')) normalizedType = '理科';
          if (rawType.toString().includes('历史')) normalizedType = '文科';

          return {
            province: provinceFromFileName,
            university: row['学校'] || row['院校'] || row['院校名称'] || row['university'] || row['高校'] || '未知学校',
            minScore: row['分数'] || row['录取线'] || row['投档线'] || row['录取分'] || row['最低分'] || row['score'] || row['minScore'] || 0,
            type: normalizedType,
            major: row['专业'] || row['专业名称'] || row['major'] || '未指定',
            year: row['年份'] || row['year'] || new Date().getFullYear().toString(),
            rank: row['位次'] || row['最低位次'] || row['排位'] || row['省排位'] || row['rank'] || 0
          };
        });

        // Submit newly parsed data
        const res = await fetch('/api/scores/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: mappedData })
        });
        const result = await res.json();
        
        if (result.success) {
           setUploadStats({ filename: file.name, count: result.count, province: provinceFromFileName });
           fetchData();
        }
      } catch (err) {
        console.error("Error parsing Excel:", err);
        alert("文件解析或上传失败。请确认上传了正确的 Excel 表格。");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">招生数据中心</h1>
        <p className="text-slate-500 mt-1 text-sm">通过导入Excel统一管理生源地高校分数线及政策基础库。文件命名请直接使用生源地名称（例如：“北京.xlsx”）。</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1 space-y-6">
           <div 
             onDragEnter={handleDrag}
             onDragLeave={handleDrag}
             onDragOver={handleDrag}
             onDrop={handleDrop}
             className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${dragActive ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
           >
             <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                 <UploadCloud className="w-8 h-8" />
             </div>
             <h3 className="font-semibold text-slate-800 mb-1">批量导入数据</h3>
             <p className="text-[13px] text-slate-500 mb-6 w-[80%] mx-auto">
               将包含排位数据的 Excel 拖拽到此处，或点击按钮选择文件。
             </p>
             <input
               ref={fileInputRef}
               type="file"
               accept=".xlsx, .xls"
               className="hidden"
               onChange={handleChange}
             />
             <button 
               onClick={() => fileInputRef.current?.click()}
               disabled={uploading}
               className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[14px] font-semibold hover:bg-blue-700 disabled:bg-blue-400 transition-colors inline-flex justify-center items-center gap-2"
             >
               {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
               {uploading ? "正在解析导入..." : "选择 Excel 文件"}
             </button>
             
             <div className="mt-8 pt-6 border-t border-slate-100 text-left">
                <div className="text-[12px] font-semibold text-slate-700 mb-3 uppercase tracking-wider">文件结构要求</div>
                <div className="text-[13px] text-slate-600 space-y-2">
                   <div className="flex items-start gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0 mt-1.5" />
                     <span>文件名 <b>必须</b> 是生源地名称（如"广东.xlsx"）</span>
                   </div>
                   <div className="flex items-start gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0 mt-1.5" />
                     <span>第一张工作表(Sheet 1)需要包含完整的核心数据</span>
                   </div>
                   <div className="flex items-start gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0 mt-1.5" />
                     <span>表头必须包含：学校、分数、选科</span>
                   </div>
                </div>
             </div>
           </div>

           {uploadStats && (
             <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
               <div className="text-emerald-600 mt-0.5">
                 <CheckCircle2 className="w-5 h-5" />
               </div>
               <div>
                  <h4 className="font-semibold text-[14px] text-emerald-800">导入成功</h4>
                  <p className="text-[13px] text-emerald-700 mt-1 leading-relaxed">
                     成功解析文件 <b>{uploadStats.filename}</b>，共提取出 <b>{uploadStats.count}</b> 条招生数据。记录的自动绑定生源地为：<b>{uploadStats.province}</b>。
                  </p>
               </div>
             </div>
           )}
        </div>

        <div className="lg:col-span-2">
           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
             <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-blue-600" />
                      <span className="text-[14px] font-semibold text-slate-800">数据池概览</span>
                   </div>
                   {selectedIds.length > 0 && (
                      <button 
                        onClick={handleBatchDelete}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[12px] font-semibold hover:bg-red-100 transition-colors border border-red-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        批量删除 ({selectedIds.length})
                      </button>
                   )}
                </div>
                
                <div className="flex items-center gap-2">
                  <select 
                    value={provinceFilter}
                    onChange={(e) => setProvinceFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-[12px] text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="">所有生源地</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="搜索高校或专业..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all w-48"
                    />
                  </div>
                </div>
             </div>
             
             <div className="flex-1 overflow-auto bg-slate-50">
               <table className="w-full border-collapse text-[13px] text-left">
                 <thead className="bg-white text-slate-500 border-b border-slate-200 sticky top-0 shadow-sm z-10">
                   <tr>
                     <th className="p-3 w-10">
                        <input 
                           type="checkbox" 
                           className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                           checked={filteredData.length > 0 && filteredData.every(d => selectedIds.includes(d.id))}
                           onChange={toggleSelectAll}
                        />
                     </th>
                     <th className="p-3 font-semibold">生源地</th>
                     <th className="p-3 font-semibold">高校名称</th>
                     <th className="p-3 font-semibold">专业类</th>
                     <th className="p-3 font-semibold">分数/要求</th>
                     <th className="p-3 font-semibold text-right">管理</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100 bg-white">
                   {loading ? (
                     <tr>
                       <td colSpan={6} className="p-8 text-center text-slate-400">正在同步后台数据...</td>
                     </tr>
                   ) : filteredData.length === 0 ? (
                     <tr>
                       <td colSpan={6} className="p-12 text-center text-slate-400">
                         {searchTerm || provinceFilter ? "没有找到匹配的记录。" : "暂无招生数据。请在左侧上传 Excel 文件进行初始化。"}
                       </td>
                     </tr>
                   ) : (
                     <>
                       {filteredData.slice().reverse().slice(0, 10).map((row) => (
                         <tr key={row.id} className={cn("hover:bg-slate-50 transition-colors", selectedIds.includes(row.id) && "bg-blue-50/30")}>
                           <td className="p-3">
                              <input 
                                type="checkbox" 
                                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                checked={selectedIds.includes(row.id)}
                                onChange={() => toggleSelect(row.id)}
                              />
                           </td>
                           <td className="p-3 font-medium text-slate-800">{row.province}</td>
                           <td className="p-3 text-slate-800 font-semibold">{row.university}</td>
                           <td className="p-3">
                             <div className="text-slate-800">{row.major}</div>
                             <div className="text-[11px] text-slate-500 mt-1 select-none"><span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-medium">{row.type}</span></div>
                           </td>
                           <td className="p-3 text-slate-800">
                             <div className="font-bold">{row.minScore}</div>
                             {row.rank ? <div className="text-[11px] text-slate-500"> #{row.rank}</div> : null}
                           </td>
                           <td className="p-3 text-right">
                             <button 
                               onClick={() => handleSingleDelete(row.id)}
                               className="text-slate-300 hover:text-red-500 transition-colors" 
                               title="删除当前记录"
                             >
                               <Trash2 className="w-[16px] h-[16px]" />
                             </button>
                           </td>
                         </tr>
                       ))}
                       {filteredData.length > 10 && (
                         <tr>
                           <td colSpan={6} className="p-4 text-center text-[12px] text-slate-400 bg-slate-50 border-t border-slate-100">
                             ...已隐藏其余 {filteredData.length - 10} 条匹配数据，请通过搜索或筛选精确查找...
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
      </div>
    </div>
  );
}
