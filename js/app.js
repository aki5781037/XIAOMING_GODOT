/**
 * 小明乐园 - 应用初始化入口
 */
window.App = window.App || {};

App.init = function () {
  // 注册所有页面
  App.Router.register('login', App.Pages.Login);
  App.Router.register('home', App.Pages.Home);
  App.Router.register('tasks', App.Pages.Tasks);
  App.Router.register('math', App.Pages.Math);
  App.Router.register('pinyin', App.Pages.Pinyin);
  App.Router.register('pet', App.Pages.Pet);
  App.Router.register('shop', App.Pages.Shop);
  App.Router.register('achievements', App.Pages.Achievements);
  App.Router.register('profile', App.Pages.Profile);

  // 检查是否有家庭数据和活跃孩子
  const hasFamily = App.Store.init();
  const activeChild = App.Store.getActiveChild();

  if (hasFamily && activeChild) {
    // 已登录，显示chrome并进入首页
    App.Components.Header.render();
    App.Components.Navbar.render();
    App.Router.navigate('home');
  } else {
    // 未登录，进入登录页
    App.Router.navigate('login');
  }
};

// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', App.init);
