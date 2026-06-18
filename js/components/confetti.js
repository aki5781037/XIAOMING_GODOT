/**
 * 小明乐园 - 庆祝纸屑动画组件
 */
window.App = window.App || {};
App.Components = App.Components || {};

App.Components.Confetti = {
  fire() {
    const container = document.getElementById('app-confetti');
    if (!container) return;
    const colors = ['#6C5CE7', '#A29BFE', '#FD79A8', '#FDCB6E', '#00B894', '#74B9FF', '#E17055', '#FF6B6B'];
    const shapes = ['⭐', '🌟', '✨', '💫', '🎉', '🎊', '❤️', '💜'];
    const count = 40;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      const useEmoji = Math.random() > 0.5;
      if (useEmoji) {
        particle.textContent = shapes[Math.floor(Math.random() * shapes.length)];
        particle.style.fontSize = (12 + Math.random() * 16) + 'px';
      } else {
        particle.style.width = (6 + Math.random() * 8) + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      }
      particle.style.position = 'absolute';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = '-20px';
      particle.style.animation = `confettiFall ${1.5 + Math.random() * 2}s ease-in ${Math.random() * 0.5}s forwards`;
      particle.style.pointerEvents = 'none';
      container.appendChild(particle);
    }
    // 清除
    setTimeout(() => { container.innerHTML = ''; }, 4000);
  }
};
