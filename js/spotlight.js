/* 轮播视图：所有照片排成一列，中间大两侧渐小，自动轮播 + 拖拽 + 点击 */

(function () {
  const app = window.PhotoApp
  const stage = document.getElementById('spotlight-stage')
  const section = document.getElementById('spotlight')
  if (!app || !stage || !section || !app.photos.length) return

  const photos = app.photos
  const total = photos.length
  const titleEl = document.getElementById('spotlight-title')
  const subEl = document.getElementById('spotlight-sub')
  const barEl = document.getElementById('spotlight-bar')

  /* 各距离档位的位移比例、缩放、透明度、遮罩（只显示中心左右各 3 张） */
  const MAX_D = 3
  const X_FRACTION = [0, 0.38, 0.64, 0.86] /* 相对舞台半宽，随容器自适应 */
  const SCALES = [1, 0.84, 0.7, 0.58]
  const OPACITY = [1, 0.85, 0.65, 0.42]
  const VEIL = [0, 0.14, 0.3, 0.46]
  const xOf = (a) => (stage.clientWidth / 2) * X_FRACTION[a]

  const INTERVAL = 4200
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let center = 0
  let timer = null
  let active = true
  let userPaused = false
  const cards = []

  function offsetOf(i) {
    let d = i - center
    while (d > total / 2) d -= total
    while (d < -total / 2) d += total
    return d
  }

  function caption(i) {
    const p = photos[i]
    titleEl.textContent = p.title || p.file || ''
    const date = app.dateOf(p.file)
    subEl.textContent = `${date ? date + ' · ' : ''}${i + 1} / ${total}`
  }

  function render() {
    cards.forEach((card, i) => {
      const d = offsetOf(i)
      const a = Math.abs(d)
      if (a > MAX_D) {
        card.style.opacity = '0'
        card.style.pointerEvents = 'none'
        card.style.transform = 'translate(-50%, -50%) translateX(0) scale(0.5)'
        card.setAttribute('aria-hidden', 'true')
        return
      }
      const dir = d < 0 ? -1 : 1
      card.style.zIndex = String(10 - a)
      card.style.opacity = String(OPACITY[a])
      card.style.transform =
        `translate(-50%, -50%) translateX(${dir * xOf(a)}px) scale(${SCALES[a]})`
      card.style.pointerEvents = 'auto'
      card.classList.toggle('is-center', d === 0)
      const veil = card.querySelector('.spotlight-veil')
      if (veil) veil.style.opacity = String(VEIL[a])
      if (d === 0) card.setAttribute('aria-current', 'true')
      else card.removeAttribute('aria-current')
      card.setAttribute('aria-hidden', 'false')
    })
    caption(center)
  }

  function restartProgress() {
    barEl.style.transition = 'none'
    barEl.style.width = '0%'
    void barEl.offsetWidth
    barEl.style.transition = `width ${INTERVAL}ms linear`
    barEl.style.width = '100%'
  }

  /* 冻结进度条在当前宽度，而不是把它清零 */
  function freezeProgress() {
    const w = barEl.getBoundingClientRect().width
    /* 视图切走时面板已隐藏，宽度为 0，此时不要覆盖已冻结的进度 */
    if (!w) return
    barEl.style.transition = 'none'
    barEl.style.width = w + 'px'
  }

  function schedule() {
    clearInterval(timer)
    if (!active || userPaused || reduceMotion) return
    restartProgress()
    timer = setInterval(() => {
      center = (center + 1) % total
      render()
      restartProgress()
    }, INTERVAL)
  }

  function pause() {
    active = false
    clearInterval(timer)
    freezeProgress()
  }

  function resume() {
    active = true
    render()
    schedule()
  }

  /* 手动暂停按钮：状态独立于视图切换，切走再回来仍保持 */
  const playBtn = document.getElementById('spotlight-play')
  function renderPlayBtn() {
    if (!playBtn) return
    playBtn.classList.toggle('is-paused', userPaused)
    playBtn.setAttribute('aria-pressed', String(userPaused))
    playBtn.setAttribute('aria-label', userPaused ? '继续轮播' : '暂停轮播')
  }
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      userPaused = !userPaused
      renderPlayBtn()
      if (userPaused) {
        clearInterval(timer)
        freezeProgress()
      } else {
        schedule()
      }
    })
  }

  function goTo(i) {
    center = ((i % total) + total) % total
    render()
    schedule()
  }

  /* 构建卡片 */
  photos.forEach((p, i) => {
    const card = document.createElement('div')
    card.className = 'spotlight-card'
    card.setAttribute('role', 'button')
    card.setAttribute('tabindex', '-1')
    card.setAttribute('aria-label', p.title || p.file || `照片 ${i + 1}`)

    const img = document.createElement('img')
    app.showImage(img, p.file)
    img.alt = p.title || ''
    img.loading = 'lazy'
    img.decoding = 'async'
    img.draggable = false
    card.appendChild(img)

    const veil = document.createElement('span')
    veil.className = 'spotlight-veil'
    card.appendChild(veil)

    card.addEventListener('click', () => {
      if (dragging || moved) return
      const d = offsetOf(i)
      if (d === 0) app.openLightbox(i)
      else goTo(i)
    })

    cards.push(card)
    stage.appendChild(card)
  })

  /* 拖拽 / 滑动 */
  let dragging = false
  let moved = false
  let startX = 0
  let lastX = 0

  stage.addEventListener('pointerdown', (e) => {
    dragging = true
    moved = false
    startX = lastX = e.clientX
    stage.setPointerCapture(e.pointerId)
    stage.classList.add('is-dragging')
    clearInterval(timer)
  })

  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return
    lastX = e.clientX
    if (Math.abs(lastX - startX) > 6) moved = true
  })

  function endDrag() {
    if (!dragging) return
    dragging = false
    stage.classList.remove('is-dragging')
    const delta = lastX - startX
    if (moved && Math.abs(delta) > 24) {
      const perCard = Math.max(60, xOf(1))
      const steps = Math.max(1, Math.round(Math.abs(delta) / perCard))
      goTo(center + (delta < 0 ? steps : -steps))
    } else {
      schedule()
    }
    setTimeout(() => {
      moved = false
    }, 0)
  }

  stage.addEventListener('pointerup', endDrag)
  stage.addEventListener('pointercancel', endDrag)

  section.addEventListener('mouseenter', () => clearInterval(timer))
  section.addEventListener('mouseleave', () => {
    if (active && !reduceMotion) schedule()
  })

  window.addEventListener('resize', render)

  window.SpotlightView = { pause, resume }

  renderPlayBtn()
  render()
  schedule()
})()
