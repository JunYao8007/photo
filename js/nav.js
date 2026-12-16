/* 导航：滚动细线 + 链接滑动下划线，首页与短文页共用 */

(function () {
  const header = document.getElementById('site-header')
  const underline = document.getElementById('nav-underline')
  const links = [...document.querySelectorAll('.nav-links .nav-link')]
  const active = links.find((l) => l.classList.contains('is-active')) || links[0]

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

})()
