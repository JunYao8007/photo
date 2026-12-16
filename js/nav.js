/* 导航：滚动细线 + 链接滑动下划线 + 移动端菜单抽屉，首页与短文页共用 */

(function () {
  const header = document.getElementById('site-header')
  const underline = document.getElementById('nav-underline')
  const links = [...document.querySelectorAll('.nav-links .nav-link')]
  const active = links.find((l) => l.classList.contains('is-active')) || links[0]
  const menuBtn = document.getElementById('nav-menu-btn')
  const sheetClose = document.getElementById('nav-sheet-close')
  const backdrop = document.getElementById('nav-backdrop')
  const sheet = document.getElementById('nav-sheet')

  /* 下划线跟随：默认停在选中项，悬停/聚焦时滑过去 */
  function place(el) {
    if (!underline || !el) return
    underline.style.width = el.offsetWidth + 'px'
    underline.style.transform = `translateX(${el.offsetLeft}px)`
  }
  links.forEach((l) => {
    l.addEventListener('mouseenter', () => place(l))
    l.addEventListener('focus', () => place(l))
    l.addEventListener('mouseleave', () => place(active))
    l.addEventListener('blur', () => place(active))
  })
  place(active)
  window.addEventListener('resize', () => {
    place(document.querySelector('.nav-links .nav-link:hover') || active)
  })

  /* 滚动后出现细线 */
  if (header) {
    const onScroll = () =>
      header.classList.toggle('is-scrolled', window.scrollY > 4)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }

  /* 移动端菜单抽屉 */
  function open() {
    document.body.classList.add('nav-open')
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true')
  }
  function close() {
    document.body.classList.remove('nav-open')
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false')
  }
  if (menuBtn) menuBtn.addEventListener('click', open)
  if (sheetClose) sheetClose.addEventListener('click', close)
  if (backdrop) backdrop.addEventListener('click', close)
  if (sheet) {
    sheet.querySelectorAll('a').forEach((a) => a.addEventListener('click', close))
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) close()
  })
})()
