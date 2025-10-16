import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";
import "./index.css";

console.log('🚀 应用启动中...');

// 添加全局错误处理
window.addEventListener('error', (e) => {
  console.error('🚨 全局错误:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('🚨 未处理的Promise拒绝:', e.reason);
});

// 强制确保页面始终使用 light 模式
document.documentElement.classList.remove('dark');
document.documentElement.classList.add('light');
localStorage.setItem('theme', 'light');

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <Toaster 
      position="top-center"
      richColors
      expand
      duration={4000}
      closeButton
    />
  </StrictMode>
);
