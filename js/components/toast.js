/**
 * 小明乐园 - Toast提示组件
 */
window.App = window.App || {};
App.Components = App.Components || {};

App.Components.Toast = {
  /** 显示提示 type: 'success'|'error'|'info'|'warning' */
  show(message, type = 'info', duration = 3000) {
    const container = document.getElementById('app-toast');
    if (!container) return;
    const icons = { success: '✅', error: '❌', info: '💡', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `<span>${icons[type] || '💡'}</span><span>${message}</span>`;
    container.appendChild(toast);
    // 自动消失
    setTimeout(() => {
      toast.classList.add('toast--exit');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};
