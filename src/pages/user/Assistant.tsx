import React, { useState } from 'react';
import { Target, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { PROVINCES } from '../../constants';

export default function Assistant() {
  const [form, setForm] = useState({ score: '', province: '北京', subjectType: '综合' });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.score) return;

    setLoading(true);
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">录取专业“冲稳保”推荐</h1>
        <p className="text-slate-500 mt-2 text-sm">结合您的成绩和本校历史录取数据，利用算法进行匹配分层推荐，为您填报志愿提供参考支撑。</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 items-start">
        <form onSubmit={handlePredict} className="md:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
           <div>
             <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">预估/实际高考成绩</label>
             <input required type="number" 
                    value={form.score} onChange={(e) => setForm({...form, score: e.target.value})}
                    placeholder="输入三位数总分" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-blue-500" />
           </div>
           
           <div>
             <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">生源地</label>
             <select value={form.province} onChange={(e) => setForm({...form, province: e.target.value})}
                     className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-blue-500">
               {PROVINCES.map(p => (
                 <option key={p} value={p}>{p}</option>
               ))}
             </select>
           </div>

           <div>
             <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">科类排布</label>
             <select value={form.subjectType} onChange={(e) => setForm({...form, subjectType: e.target.value})}
                     className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-blue-500">
               <option value="综合">综合改革</option>
               <option value="理科">普通理科</option>
               <option value="文科">普通文科</option>
             </select>
           </div>

           <button type="submit" disabled={loading} className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[14px] font-semibold transition-colors flex justify-center items-center gap-2 disabled:bg-blue-400">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "正在运算推荐方案..." : "一键生成报考推荐"}
           </button>
        </form>

        <div className="md:col-span-2 space-y-6">
           {result ? (
             <>
               <Section title="冲一冲 (Reach)" icon={Target} colorClass="text-red-600 bg-red-50 border-red-200" data={result.reach} description="录取有难度，但有一线机会的专业。" />
               <Section title="稳一稳 (Match)" icon={CheckCircle2} colorClass="text-blue-600 bg-blue-50 border-blue-200" data={result.match} description="录取希望较高，分数域吻合的专业。" />
               <Section title="保一保 (Safety)" icon={ShieldCheck} colorClass="text-green-600 bg-green-50 border-green-200" data={result.safety} description="录取十分有把握，可作兜底的专业。" />
             </>
           ) : (
             <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-50/50 border border-dashed rounded-xl text-center p-8">
                <Target className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-slate-700 font-medium tracking-tight">暂无运算结果</h3>
                <p className="text-slate-400 text-sm mt-2 max-w-xs leading-relaxed">在左侧录入生源地及成绩信息，系统将为您生成“冲、稳、保”三层次策略。</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, colorClass, data, description }: { title: string, icon: any, colorClass: string, data: any[], description: string }) {
  return (
    <div className={`p-4 rounded-2xl border border-slate-200 bg-white shadow-sm`}>
      <div className="flex items-center gap-2 mb-2">
         <Icon className={`w-5 h-5 ${colorClass.split(' ')[0]}`} />
         <h3 className={`font-semibold text-[15px] ${colorClass.split(' ')[0]}`}>{title}</h3>
      </div>
      <p className="text-[13px] text-slate-500 mb-4">{description}</p>
      
      <div className="space-y-3">
        {data.length > 0 ? data.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
            <div>
              <div className="font-semibold text-slate-900 text-[14px]">{item.university}</div>
              <div className="text-[12px] text-slate-500">{item.major} · {item.type}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-900">{item.minScore}分</div>
              <div className="text-[11px] text-slate-400">#{item.rank}名</div>
            </div>
          </div>
        )) : (
          <div className="py-4 text-center text-slate-400 text-[13px]">暂无匹配专业</div>
        )}
      </div>
    </div>
  );
}
