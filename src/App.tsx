import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navigation } from './components/Navigation';

// User imports
import InfoQuery from './pages/user/InfoQuery';
import Chatbot from './pages/user/Chatbot';
import Assistant from './pages/user/Assistant';

// Admin imports
import Dashboard from './pages/admin/Dashboard';
import KnowledgeBaseAdmin from './pages/admin/KnowledgeBase';
import DataManagement from './pages/admin/DataManagement';
import SystemLogs from './pages/admin/SystemLogs';

// Fallback pages (mock representations for completeness)
const PlaceholderPage = ({ title, description }: { title: string, description: string }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center max-w-lg mx-auto">
    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-6">
       <span className="text-2xl">⏳</span>
    </div>
    <h2 className="text-xl font-bold text-slate-800 mb-2">{title}</h2>
    <p className="text-slate-500">{description}</p>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigation />}>
          <Route index element={<Navigate to="/user/query" replace />} />
          
          {/* User Routes */}
          <Route path="user/query" element={<InfoQuery />} />
          <Route path="user/chat" element={<Chatbot />} />
          <Route path="user/assistant" element={<Assistant />} />
          <Route path="user/profile" element={<PlaceholderPage title="个人中心" description="用户信息、收藏记录、账户设置等模块将在此页面展示。" />} />

          {/* Admin Routes */}
          <Route path="admin/dashboard" element={<Dashboard />} />
          <Route path="admin/data" element={<DataManagement />} />
          <Route path="admin/knowledge" element={<KnowledgeBaseAdmin />} />
          <Route path="admin/logs" element={<SystemLogs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
