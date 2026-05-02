import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Search, BookOpen, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface KBItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export default function KnowledgeBaseAdmin() {
  const [data, setData] = useState<KBItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Form Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<KBItem | null>(null);
  const [form, setForm] = useState({ question: '', answer: '', category: '录取政策' });
  const [saving, setSaving] = useState(false);

  const fetchKB = () => {
    setLoading(true);
    fetch('/api/knowledge')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchKB();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这条知识点吗？')) return;
    try {
      await fetch(`/api/knowledge/${id}`, { method: 'DELETE' });
      fetchKB();
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenModal = (item?: KBItem) => {
    if (item) {
      setEditingItem(item);
      setForm({ question: item.question, answer: item.answer, category: item.category });
    } else {
      setEditingItem(null);
      setForm({ question: '', answer: '', category: '录取政策' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingItem ? `/api/knowledge/${editingItem.id}` : '/api/knowledge';
      const method = editingItem ? 'PUT' : 'POST';
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setShowModal(false);
      fetchKB();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const filteredData = data.filter(item => {
    const matchesCategory = filter === '' || item.category === filter;
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">大模型知识库维护</h1>
          <p className="text-slate-500 mt-1 text-sm">支撑多轮智能问答的基础预设语料库，您可以新增、分类、调优问答对。</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-blue-600 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-all shadow-sm active:scale-95"
          >
             <Plus className="w-4 h-4" /> 新增知识条目
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[700px]">
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
           <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span className="text-[14px] font-semibold text-slate-800">有效知识库 ({filteredData.length})</span>
           </div>
           
           <div className="flex items-center gap-3">
             <select 
               value={filter}
               onChange={(e) => setFilter(e.target.value)}
               className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-[12px] text-slate-700 focus:outline-none ring-blue-500/10 focus:ring-2"
             >
               <option value="">全部分类</option>
               <option value="录取政策">录取政策</option>
               <option value="专业详情">专业详情</option>
               <option value="流程类">流程类</option>
             </select>
             <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="搜索问题或答案..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/10 w-48 sm:w-64 transition-all"
                />
             </div>
           </div>
        </div>
        
        <div className="flex-1 overflow-auto bg-white divide-y divide-slate-100">
           {loading ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
               <Loader2 className="w-6 h-6 animate-spin" />
               <span className="text-[13px]">加载知识库内容...</span>
             </div>
           ) : filteredData.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center italic">
                <Search className="w-8 h-8 mb-3 opacity-20" />
                <span className="text-[13px]">未找到相关的知识条目。</span>
             </div>
           ) : filteredData.map((item) => (
             <div key={item.id} className="p-5 hover:bg-slate-50/50 transition-colors group">
                <div className="flex justify-between items-start mb-3">
                   <div className="flex items-start gap-4 pr-6">
                      <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-1 rounded-md uppercase font-bold shrink-0 tracking-wider">
                        {item.category}
                      </span>
                      <h4 className="font-bold text-slate-800 text-[15px] leading-snug tracking-tight">{item.question}</h4>
                   </div>
                   <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(item)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                   </div>
                </div>
                <div className="pl-14 text-[13.5px] text-slate-600 leading-relaxed border-l-2 border-slate-100 ml-16">
                   {item.answer}
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
             <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                   </div>
                   <div>
                      <h3 className="font-bold text-slate-900 leading-tight">{editingItem ? '修改知识库条目' : '新增知识库条目'}</h3>
                      <p className="text-[12px] text-slate-500 mt-0.5">请录入精准且具备通识性的问答内容。</p>
                   </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-full transition-colors order-last">
                   <X className="w-5 h-5 text-slate-400" />
                </button>
             </div>

             <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">知识分类</label>
                    <div className="flex flex-wrap gap-2">
                       {['录取政策', '专业详情', '流程类'].map(cat => (
                         <button 
                           key={cat}
                           type="button"
                           onClick={() => setForm({...form, category: cat})}
                           className={cn(
                             "px-4 py-2 rounded-xl text-[13px] font-semibold transition-all border",
                             form.category === cat 
                              ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200" 
                              : "bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600"
                           )}
                         >
                           {cat}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">咨询问题 (Question)</label>
                    <input 
                      required
                      type="text"
                      placeholder="例如：学校转专业有什么具体门槛？"
                      value={form.question}
                      onChange={(e) => setForm({...form, question: e.target.value})}
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[14px] outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">官方标准答复 (Answer)</label>
                    <textarea 
                      required
                      rows={6}
                      placeholder="请录入具体的文字回复..."
                      value={form.answer}
                      onChange={(e) => setForm({...form, answer: e.target.value})}
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[14px] outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                   <button 
                     type="button"
                     onClick={() => setShowModal(false)}
                     className="flex-1 px-6 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl text-[14px] font-bold transition-all shadow-sm shadow-slate-100"
                   >
                     取消
                   </button>
                   <button 
                     type="submit"
                     disabled={saving}
                     className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-[14px] font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100 active:scale-95 disabled:bg-blue-400"
                   >
                     {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                     {saving ? "正在提交..." : "确定并保存"}
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
}
