import React from 'react';

export default function Dashboard() {
  return (
    <div className="space-y-6 max-w-full">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden max-w-full">
        <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
          <div className="font-semibold text-[15px] text-slate-800">热门专业分数线参考</div>
        </div>
        <div className="px-1 py-0 overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="text-left p-3 bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">专业名称</th>
                <th className="text-left p-3 bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">省份</th>
                <th className="text-left p-3 bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">2023分数</th>
                <th className="text-left p-3 bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">选科</th>
              </tr>
            </thead>
            <tbody>
              {[
                { major: "人工智能", prov: "广东", score: "658", req: "物理" },
                { major: "金融学", prov: "浙江", score: "662", req: "不限" },
                { major: "临床医学", prov: "山东", score: "671", req: "物+化+生" },
                { major: "自动化", prov: "江苏", score: "642", req: "物理" },
                { major: "电子信息", prov: "四川", score: "635", req: "物理" }
              ].map((row, i) => (
                <tr key={i}>
                  <td className="p-3 border-b border-slate-200 text-slate-800">{row.major}</td>
                  <td className="p-3 border-b border-slate-200 text-slate-800">{row.prov}</td>
                  <td className="p-3 border-b border-slate-200 text-slate-800">{row.score}</td>
                  <td className="p-3 border-b border-slate-200 text-slate-800">{row.req}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-3 text-center">
          <a href="#" className="text-[12px] text-blue-600 font-semibold no-underline hover:text-blue-700">查看完整招生计划与历史数据 →</a>
        </div>
      </div>
    </div>
  );
}
