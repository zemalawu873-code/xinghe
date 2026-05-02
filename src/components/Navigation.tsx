import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  BarChart3, Settings, BookOpen, Database, Users, Shield, 
  MessageSquare, UserCircle, Search, Lightbulb, Bell, LogOut, Menu, X, Compass, KeyRound
} from 'lucide-react';
import { cn } from '../lib/utils';

export function Navigation() {
  const [isAdmin, setIsAdmin] = useState(false); // simple mock role switch
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Password Prompt State
  const [showPrompt, setShowPrompt] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const userLinks: { to: string; icon: any; label: string; badge?: string }[] = [
    { to: "/user/query", icon: Search, label: "信息查询" },
    { to: "/user/chat", icon: MessageSquare, label: "智能问答", badge: "AI" },
    { to: "/user/assistant", icon: Lightbulb, label: "报考辅助", badge: "Smart" },
    { to: "/user/profile", icon: UserCircle, label: "个人中心" },
  ];

  const adminLinks: { to: string; icon: any; label: string; badge?: string }[] = [
    { to: "/admin/dashboard", icon: BarChart3, label: "数据看板" },
    { to: "/admin/data", icon: Database, label: "招生数据" },
    { to: "/admin/knowledge", icon: BookOpen, label: "知识库管理" },
    { to: "/admin/logs", icon: Settings, label: "系统配置与日志" },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const handleSwitchRole = () => {
    if (isAdmin) {
      // Switch back to user immediately
      setIsAdmin(false);
      navigate("/user/query");
      setMobileMenuOpen(false);
    } else {
      // Prompt for password
      setShowPrompt(true);
      setPassword('');
      setError('');
      setMobileMenuOpen(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '666') {
      setIsAdmin(true);
      setShowPrompt(false);
      navigate("/admin/dashboard");
    } else {
      setError('密码不正确 (提示: 666)');
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-slate-200 h-full shrink-0">
        <div className="flex items-center gap-2 p-6 shrink-0 text-blue-600 mb-4">
          <Compass className="w-6 h-6 stroke-[2.5px]" />
          <span className="font-bold text-lg tracking-tight text-slate-800">招生咨询</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto px-6 space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 mb-3 mt-2">
             {isAdmin ? '系统管理' : '咨询门户'}
          </div>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors mb-1",
                isActive ? "bg-blue-50 text-blue-600" : "text-slate-800 hover:bg-slate-100"
              )}
            >
              <link.icon className="w-[18px] h-[18px]" strokeWidth={2} />
              <span>{link.label}</span>
              {link.badge && (
                 <span className="ml-auto text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
                   {link.badge}
                 </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 shrink-0">
          <div className="flex items-center justify-between px-2">
            <span className="text-[12px] text-slate-500 font-semibold">当前应用视图</span>
            <button 
              onClick={handleSwitchRole}
              className="text-[11px] font-semibold bg-slate-100 px-2 py-1 rounded border border-slate-200 text-slate-600 hover:text-blue-600 cursor-pointer"
            >
              切换至{isAdmin ? '用户端' : '管理端'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-[64px] flex items-center justify-between px-4 sm:px-8 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center md:hidden gap-3">
             <button onClick={() => setMobileMenuOpen(true)}>
               <Menu className="w-6 h-6 text-slate-600" />
             </button>
             <span className="font-semibold text-lg tracking-tight">高校本科招生咨询服务系统</span>
          </div>

          <div className="hidden md:flex items-center text-[15px] font-semibold text-slate-800">
             高校本科招生咨询服务系统
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 relative">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 pl-4">
              <div className="hidden sm:block text-right">
                <div className="text-[13px] font-semibold text-slate-800">{isAdmin ? '管理员: 陈老师' : '考生用户'}</div>
                <div className="text-[11px] text-slate-500">{isAdmin ? '教务招生办' : '注册用户'}</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">
                {isAdmin ? 'C' : 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-auto bg-slate-50 p-6">
          <Outlet />
        </div>
      </main>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
           <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileMenuOpen(false)} />
           <aside className="relative w-64 max-w-[80%] bg-white h-full flex flex-col shadow-xl">
              <div className="flex items-center justify-between p-4 border-b">
                 <span className="font-semibold text-lg tracking-tight">菜单</span>
                 <button onClick={() => setMobileMenuOpen(false)}><X className="w-5 h-5 text-slate-500" /></button>
              </div>
              <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <link.icon className="w-5 h-5" />
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="p-4 border-t shrink-0">
                 <button 
                  onClick={handleSwitchRole}
                  className="w-full mb-2 bg-slate-100 px-3 py-2 rounded border text-sm text-slate-600 hover:text-blue-600 cursor-pointer"
                >
                  切换至{isAdmin ? '用户端' : '管理端'}
                </button>
              </div>
           </aside>
        </div>
      )}

      {/* Password Prompt Modal */}
      {showPrompt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm overflow-hidden flex flex-col">
            <div className="p-6">
               <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                 <KeyRound className="w-6 h-6" />
               </div>
               <h3 className="text-[18px] font-bold text-slate-900 tracking-tight">管理端身份验证</h3>
               <p className="text-[13px] text-slate-500 mt-1 mb-6">请输入超级管理员口令以继续访问控制台面。</p>
               
               <form onSubmit={handlePasswordSubmit}>
                 <div className="mb-4">
                   <input
                     autoFocus
                     type="password"
                     value={password}
                     onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                     }}
                     placeholder="输入授权口令..."
                     className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                   />
                   {error && <p className="text-[12px] text-red-500 mt-1.5 font-medium">{error}</p>}
                 </div>
                 
                 <div className="flex gap-3">
                    <button 
                      type="button" 
                      onClick={() => setShowPrompt(false)}
                      className="flex-1 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[14px] font-semibold transition-colors"
                    >
                      取消
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold transition-colors"
                    >
                      验证
                    </button>
                 </div>
               </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
