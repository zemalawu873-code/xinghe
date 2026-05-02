import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: '您好！我是高校本科招生智能辅助助手。您可以向我询问历年分数线、专业报考解读或志愿填报流程等问题。' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [kb, setKb] = useState<any[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/knowledge')
      .then(res => res.json())
      .then(data => setKb(data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    if (!process.env.GEMINI_API_KEY) {
      setMessages(prev => [...prev, 
        { role: 'user', content: input },
        { role: 'model', content: '⚠️ 检测到未配置 GEMINI_API_KEY。请在 .env 文件（本地环境）或 Settings -> Secrets（云端环境）中配置有效的 API Key 后再尝试。' }
      ]);
      setInput('');
      return;
    }
    
    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const systemInstruction = `你是一个专业的高校招生理咨询助手。
请结合以下知识回答用户关于高校招生、校园生活、报考政策等相关的问题，并保持专业、耐心和友好的语气：

知识库内容：
${kb.map((k: any) => `Q: ${k.question}\nA: ${k.answer}`).join("\n\n")}

重要规则：如果用户提出的问题与高考招生、专业选择、学校政策、校园生活等完全无关（例如：要求你写代码、讲笑话、分析经济局势、翻译文章等），请**务必委婉拒绝**，不要回答具体内容，并提醒用户你的职责仅限于解答高校招生相关问题。`;

      const chat = ai.chats.create({
        model: "gemini-3.1-pro-preview",
        config: { systemInstruction },
        history: messages
          .filter(m => m.content !== '您好！我是高校本科招生智能辅助助手。您可以向我询问历年分数线、专业报考解读或志愿填报流程等问题。')
          .map(m => ({
            role: m.role,
            parts: [{ text: m.content }]
          }))
      });

      const result = await chat.sendMessage({ message: userMsg.content });
      setMessages(prev => [...prev, { role: 'model', content: result.text || '未获得有效响应' }]);
    } catch (e) {
      console.error("AI Error:", e);
      setMessages(prev => [...prev, { role: 'model', content: '抱歉，系统响应或授权出错。请确保已在 Settings -> Secrets 中设置了正确的 GEMINI_API_KEY。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
         <div className="font-semibold text-[15px] text-slate-800">Llama-2 智能招生咨询顾问</div>
         <div className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[11px] font-semibold uppercase">在线交互中</div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#fafafa] flex flex-col">
        {messages.map((msg, i) => (
            <div key={i} className={cn(
              "max-w-[85%] px-4 py-3 rounded-xl text-[14px] leading-relaxed",
              msg.role === 'user' 
                ? "bg-blue-600 text-white self-end" 
                : "bg-white border border-slate-200 text-slate-800 self-start markdown-body" 
            )}>
              {msg.content}
            </div>
        ))}
        {loading && (
            <div className="max-w-[85%] px-4 py-3 rounded-xl text-[14px] bg-white border border-slate-200 text-slate-500 self-start flex items-center gap-2">
               <Loader2 className="w-4 h-4 animate-spin" />
               正在分析历年招生数据和政策...
            </div>
        )}
        <div ref={bottomRef} className="h-2" />
      </div>

      <div className="p-4 bg-white border-t border-slate-200 flex gap-3">
          <input
            type="text"
            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-[14px] focus:outline-none focus:border-blue-500 disabled:bg-slate-50"
            placeholder="在此输入您的问题..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            disabled={loading}
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold text-[14px] hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer border-none"
          >
            发送
          </button>
      </div>
    </div>
  );
}
