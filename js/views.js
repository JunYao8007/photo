/* 视图切换：轮播 / 列表 / 目录，分段控件带滑动高亮 */

(function () {
  const app = window.PhotoApp
  const spot = window.SpotlightView
  const switcher = document.getElementById('view-switcher')
  if (!app || !switcher || !app.photos.length) return

  const photos = app.photos
  const marker = document.getElementById('segmented-marker')
  const tabs = [...switcher.querySelectorAll('.seg')]
  const panels = {
    carousel: document.getElementById('spotlight'),
    list: document.getElementById('view-list'),
    grid: document.getElementById('view-grid'),
  }

  function dateLabel(i) {
    const d = app.dateOf(photos[i].file)
    return `${d ? d + ' · ' : ''}${i + 1} / ${photos.length}`
  }

  /* ---------- 列表：小缩略图 + 标题 + 日期，横线分隔 ---------- */
  function buildList() {
    const box = document.getElementById('photo-list')
    if (!box || box.children.length) return
    photos.forEach((p, i) => {
      const row = document.createElement('button')
      row.type = 'button'
      row.className = 'list-row'
      row.setAttribute('aria-label', p.title || p.file || `照片 ${i + 1}`)

      const thumb = document.createElement('span')
      thumb.className = 'list-thumb'
      const img = document.createElement('img')
      img.loading = 'lazy'
      img.decoding = 'async'
      img.alt = ''
      app.showImage(img, p.file)
      thumb.appendChild(img)

      const main = document.createElement('span')
      main.className = 'list-main'
      const title = document.createElement('span')
      title.className = 'list-title'
      title.textContent = p.title || p.file || ''
      const meta = document.createElement('span')
      meta.className = 'list-meta'
      meta.textContent = dateLabel(i)
      main.append(title, meta)

      if (p.video) {
        const live = document.createElement('span')
        live.className = 'list-live'
        live.textContent = '实况'
        main.appendChild(live)
      }

      row.append(thumb, main)
      row.addEventListener('click', () => app.openLightbox(i))
      box.appendChild(row)
    })
  }

  /* ---------- 目录：竖版卡片网格 ---------- */
  function buildGrid() {
    const box = document.getElementById('photo-grid')
    if (!box || box.children.length) return
    photos.forEach((p, i) => {
      const card = document.createElement('button')
      card.type = 'button'
      card.className = 'grid-card'
      card.setAttribute('aria-label', p.title || p.file || `照片 ${i + 1}`)

      const cover = document.createElement('span')
      cover.className = 'grid-cover'
      const img = document.createElement('img')
      img.loading = 'lazy'
      img.decoding = 'async'
      img.alt = ''
      app.showImage(img, p.file)
      cover.appendChild(img)

      if (p.video) {
        const badge = document.createElement('span')
        badge.className = 'live-badge'
        badge.setAttribute('aria-label', '实况')
        badge.innerHTML = `
          <svg class="live-icon" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.2" />
            <circle cx="8" cy="8" r="2.4" />
            <path d="M8 1.8a6.2 6.2 0 0 1 5.4 3.1M8 14.2A6.2 6.2 0 0 1 2.6 11.1" />
          </svg>
          <span>实况</span>
        `
        cover.appendChild(badge)
      }

      const meta = document.createElement('span')
      meta.className = 'grid-meta'
      const title = document.createElement('span')
      title.className = 'grid-title'
      title.textContent = p.title || p.file || ''
      const sub = document.createElement('span')
      sub.className = 'grid-sub'
      sub.textContent = dateLabel(i)
      meta.append(title, sub)

      card.append(cover, meta)
      card.addEventListener('click', () => app.openLightbox(i))
      box.appendChild(card)
    })
  }

  /* ---------- 分段切换 ---------- */
  function moveMarker(tab) {
    if (!marker || !tab) return
    marker.style.width = tab.offsetWidth + 'px'
    marker.style.transform = `translateX(${tab.offsetLeft}px)`
  }

  function setView(name) {
    tabs.forEach((tab) => {
      const on = tab.dataset.view === name
      tab.classList.toggle('is-active', on)
      tab.setAttribute('aria-selected', String(on))
      if (on) moveMarker(tab)
    })

    Object.entries(panels).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== name
    })
    document.body.dataset.view = name

    if (name === 'carousel') {
      spot && spot.resume()
    } else {
      spot && spot.pause()
      if (name === 'list') buildList()
      if (name === 'grid') buildGrid()
    }
  }

  switcher.addEventListener('click', (e) => {
    const tab = e.target.closest('.seg')
    if (tab) setView(tab.dataset.view)
  })

  window.addEventListener('resize', () => {
    moveMarker(switcher.querySelector('.seg.is-active'))
  })

  /* 初始为轮播 */
  setView('carousel')
})()
