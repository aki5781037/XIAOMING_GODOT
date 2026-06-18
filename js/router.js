/**
 * 小明乐园 - SPA路由器
 * 管理页面切换与导航
 */
window.App = window.App || {};

App.Router = {
  routes: {},
  currentPage: null,
  params: null,

  /** 注册页面 */
  register(name, pageObj) {
    this.routes[name] = pageObj;
  },

  /** 导航到指定页面 */
  navigate(name, params) {
    if (!this.routes[name]) {
      console.warn(`[Router] 页面 "${name}" 未注册`);
      return;
    }

    // 销毁当前页面
    if (this.currentPage && this.routes[this.currentPage]) {
      try {
        this.routes[this.currentPage].destroy?.();
      } catch (e) {
        console.error('[Router] 页面销毁出错:', e);
      }
    }

    this.currentPage = name;
    this.params = params || null;

    const main = document.getElementById('app-main');
    if (!main) return;

    // 判断是否显示chrome（header + navbar），沉浸式页面（login, home, math, pinyin）隐藏常规栏
    const appEl = document.getElementById('app');
    const isNoChromePage = ['login', 'home', 'math', 'pinyin', 'pet', 'shop', 'achievements', 'profile'].includes(name);
    if (appEl) {
      appEl.classList.toggle('no-chrome', isNoChromePage);
    }

    // 渲染新页面
    try {
      this.routes[name].render(main);
      // 添加进入动画
      main.classList.add('page-enter');
      setTimeout(() => main.classList.remove('page-enter'), 400);
      // 调用afterRender
      this.routes[name].afterRender?.();
    } catch (e) {
      console.error(`[Router] 页面 "${name}" 渲染出错:`, e);
      main.innerHTML = `<div class="empty-state"><div class="empty-state__icon">😥</div><div class="empty-state__title">页面加载失败</div></div>`;
    }

    // 更新导航栏高亮
    if (App.Components?.Navbar) {
      App.Components.Navbar.setActive(name);
    }

    // 更新header
    if (name !== 'login' && App.Components?.Header) {
      App.Components.Header.update();
    }
  },

  /** 获取当前页面名称 */
  getCurrentPage() {
    return this.currentPage;
  },

  /** 初始化路由，跳转到默认页面 */
  init(defaultPage) {
    this.navigate(defaultPage);
  }
};
