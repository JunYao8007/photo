/* 明暗主题：跟随系统 + 手动切换（记忆在浏览器里），多页面共用 */

(function () {
  const root = document.documentElement
  const saved = localStorage.getItem('theme')
  if (saved === 'dark' || saved === 'light') {
    root.dataset.theme = saved
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    root.dataset.theme = 'dark'
  }
  const btn = document.getElementById('theme-toggle')
  if (btn) {
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
      root.dataset.theme = next
      localStorage.setItem('theme', next)
    })
  }
})()
