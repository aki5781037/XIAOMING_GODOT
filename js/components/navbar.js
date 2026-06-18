/**
 * 小明乐园 - 底部导航栏组件
 */
window.App = window.App || {};
App.Components = App.Components || {};

App.Components.Navbar = {
  render() {
    const el = document.getElementById('app-navbar');
    if (!el) return;
    const items = App.Constants.NAV_ITEMS;
    el.innerHTML = `<div class="nav-bar" id="nav-bar">
      ${items.map(item => `
        <div class="nav-item" data-page="${item.id}" id="nav-${item.id}">
          <span class="nav-item__icon">${item.icon}</span>
          <span class="nav-item__label">${item.label}</span>
        </div>
      `).join('')}
    </div>`;
    // 绑定点击事件
    el.querySelectorAll('.nav-item').forEach(navItem => {
      navItem.addEventListener('click', () => {
        const page = navItem.dataset.page;
        App.Router.navigate(page);
      });
    });
  },

  setActive(pageName) {
    // tasks页面也高亮"学习"，math和pinyin也归属tasks
    const navMapping = { math: 'tasks', pinyin: 'tasks', achievements: 'profile' };
    const activeNav = navMapping[pageName] || pageName;

    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('nav-item--active', item.dataset.page === activeNav);
    });
  }
};
