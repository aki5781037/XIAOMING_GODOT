/**
 * 小明乐园 - 弹窗组件
 */
window.App = window.App || {};
App.Components = App.Components || {};

App.Components.Modal = {
  /** 显示弹窗 */
  show({ title, content, buttons, onClose }) {
    const el = document.getElementById('app-modal');
    if (!el) return;
    const buttonsHtml = buttons ? buttons.map(b =>
      `<button class="btn ${b.class || 'btn--primary'} btn--sm" data-action="${b.action || ''}">${b.text}</button>`
    ).join('') : '<button class="btn btn--primary btn--sm" data-action="close">好的</button>';

    el.innerHTML = `<div class="modal-overlay" id="modal-overlay">
      <div class="modal-content">
        <div class="modal-content__close" id="modal-close-btn">✕</div>
        <div class="modal-content__title">${title || ''}</div>
        <div class="modal-content__body">${content || ''}</div>
        <div class="modal-content__buttons" id="modal-buttons">${buttonsHtml}</div>
      </div>
    </div>`;
    el.style.display = 'block';

    // 关闭按钮
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      this.hide();
      onClose?.();
    });

    // 点击遮罩关闭
    document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') { this.hide(); onClose?.(); }
    });

    // 按钮事件
    document.getElementById('modal-buttons')?.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'close') { this.hide(); onClose?.(); }
        // 查找对应的按钮回调
        const buttonDef = buttons?.find(b => b.action === action);
        if (buttonDef?.onClick) buttonDef.onClick();
      });
    });
  },

  /** 隐藏弹窗 */
  hide() {
    const el = document.getElementById('app-modal');
    if (el) { el.style.display = 'none'; el.innerHTML = ''; }
  },

  /** 确认弹窗快捷方法 */
  confirm({ title, content, confirmText, cancelText, onConfirm, onCancel }) {
    this.show({
      title: title || '确认',
      content: content || '确定要执行此操作吗？',
      buttons: [
        { text: cancelText || '取消', class: 'btn--ghost', action: 'cancel', onClick: () => { this.hide(); onCancel?.(); } },
        { text: confirmText || '确定', class: 'btn--primary', action: 'confirm', onClick: () => { this.hide(); onConfirm?.(); } }
      ]
    });
  },

  /** 输入弹窗 */
  prompt({ title, placeholder, defaultValue, onSubmit }) {
    this.show({
      title: title || '请输入',
      content: `<input class="input" id="modal-input" placeholder="${placeholder || ''}" value="${defaultValue || ''}" autofocus>`,
      buttons: [
        { text: '取消', class: 'btn--ghost', action: 'cancel', onClick: () => this.hide() },
        { text: '确定', class: 'btn--primary', action: 'submit', onClick: () => {
          const val = document.getElementById('modal-input')?.value?.trim();
          if (val) { this.hide(); onSubmit?.(val); }
        }}
      ]
    });
    // 自动聚焦
    setTimeout(() => document.getElementById('modal-input')?.focus(), 100);
  }
};
