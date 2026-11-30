/* 瀑布流分页渲染（照片/HEIC/实况 + 穿插短文卡）+ 灯箱 + 明暗主题，零依赖 */

(function () {
  /* 清单文件语法出错时给提示，避免整页空白 */
  if (typeof ITEMS === 'undefined') {
    const tip = document.getElementById('empty-tip')
    tip.hidden = false
    tip.textContent = '清单文件 js/photos.js 有语法错误：请检查括号和逗号是否配对'
    return
  }

  const masonry = document.getElementById('masonry')
  const emptyTip = document.getElementById('empty-tip')
  const countEl = document.getElementById('photo-count')
  const loadMoreWrap = document.getElementById('load-more-wrap')
  const loadMoreBtn = document.getElementById('load-more')
  const endTip = document.getElementById('end-tip')
  const sentinel = document.getElementById('sentinel')

  const PAGE_SIZE = 6 // 首屏及每页条目数（照片 + 短文卡合计）

  /* 按 EXIF 拍摄时间从新到旧排序；没有拍摄时间的条目排在最后 */
  const shootDate = (item) =>
    (typeof EXIF_DATA !== 'undefined' && EXIF_DATA[item.file]?.date) || ''
  const sortedItems = [...ITEMS].sort((a, b) =>
    shootDate(b).localeCompare(shootDate(a)),
  )
  const photos = sortedItems.filter((item) => item.file)
  let shown = 0

  /* ---------- 图片显示：普通图片直出，HEIC 兼容所有浏览器 ---------- */
  const decodedCache = new Map()
  let heicLibPromise = null

  function ensureHeicLib() {
    if (!heicLibPromise) {
      heicLibPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script')
        s.src = 'libs/heic2any.min.js'
        s.onload = resolve
        s.onerror = () => reject(new Error('heic2any 加载失败'))
        document.head.appendChild(s)
      })
    }
    return heicLibPromise
  }

  function showImage(img, file) {
    const isHeic = /\.heic$/i.test(file)
    const cached = decodedCache.get(file)
    if (cached) {
      img.src = cached
      return
    }

    let decoding = false
    const decode = () => {
      if (decoding) return
      decoding = true
      if (decodedCache.has(file)) {
        img.src = decodedCache.get(file)
        return
      }
      ensureHeicLib()
        .then(() => fetch(`photos/${file}`))
        .then((r) => r.blob())
        .then((blob) =>
          window.heic2any({ blob, toType: 'image/jpeg', quality: 0.92 }),
        )
        .then((res) => {
          const out = Array.isArray(res) ? res[0] : res
          const url = URL.createObjectURL(out)
          decodedCache.set(file, url)
          img.src = url
        })
        .catch(() => {
          img.alt = '图片加载失败：' + file
        })
    }

    img.src = `photos/${file}`
    if (!isHeic) return

    img.addEventListener('error', decode, { once: true })
    if (img.complete && img.naturalWidth === 0) decode()
    setTimeout(() => {
      if (!decoding && img.complete && img.naturalWidth === 0) decode()
    }, 1500)
  }

  /* ---------- 单个条目渲染 ---------- */
  function renderItem(item) {
    const frame = document.createElement('figure')
    frame.className = 'frame frame-enter'
    frame.setAttribute('data-index', photos.indexOf(item))

    const img = document.createElement('img')
    img.loading = 'lazy'
    img.decoding = 'async'
    img.alt = item.title || ''
    showImage(img, item.file)
    frame.appendChild(img)

    let video = null
    if (item.video) {
      video = document.createElement('video')
      video.className = 'frame-video'
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'none'
      video.setAttribute('playsinline', '')
      video.src = `photos/${item.video}`
      frame.appendChild(video)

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
      frame.appendChild(badge)

      let hovering = false
      video.addEventListener('playing', () => {
        if (hovering) frame.classList.add('playing')
      })
      frame.addEventListener('mouseenter', () => {
        hovering = true
        video.play().catch(() => {})
      })
      frame.addEventListener('mouseleave', () => {
        hovering = false
        frame.classList.remove('playing')
        video.pause()
        video.currentTime = 0
      })
    }

    if (item.title) {
      const cap = document.createElement('figcaption')
      cap.className = 'frame-caption'
      cap.textContent = item.title
      frame.appendChild(cap)
    }

    frame.addEventListener('click', () => openLightbox(photos.indexOf(item)))
    masonry.appendChild(frame)
  }

  /* ---------- 分页 ---------- */
  function updateMoreUI() {
    const done = shown >= sortedItems.length
    loadMoreWrap.hidden = done || !sortedItems.length
    endTip.hidden = !done || !sortedItems.length
    if (done) observer.disconnect()
  }

  function renderNextPage() {
    const slice = sortedItems.slice(shown, shown + PAGE_SIZE)
    slice.forEach(renderItem)
    shown += slice.length
    updateMoreUI()
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && shown < sortedItems.length) renderNextPage()
    },
    { rootMargin: '300px' },
  )

  if (!sortedItems.length) {
    emptyTip.hidden = false
    countEl.textContent = '共 0 帧'
  } else {
    countEl.textContent = `共 ${photos.length} 帧`
    renderNextPage()
  }

  observer.observe(sentinel)

  loadMoreBtn.addEventListener('click', renderNextPage)

  document.getElementById('year').textContent = new Date().getFullYear()

  /* ---------- 首页短文栏：最新 3 篇（按日期倒序） ---------- */
  const latestWords = document.getElementById('latest-words')
  if (latestWords && typeof WORDS !== 'undefined') {
    const sortedWords = [...WORDS].sort((a, b) =>
      (b.date || '').localeCompare(a.date || ''),
    )
    sortedWords.slice(0, 1).forEach((w) => {
      latestWords.appendChild(buildWordItem(w))
    })
  }

  /* ---------- 灯箱（实况条目播放视频，其余显示静图） ---------- */
  const lightbox = document.getElementById('lightbox')
  const lbFig = document.getElementById('lb-figure')
  const lbIndex = document.getElementById('lb-index')
  const lbInfo = document.getElementById('lb-info')
  const lbInfoTitle = document.getElementById('lb-info-title')
  const lbInfoList = document.getElementById('lb-info-list')
  let current = 0

  const EXIF_FIELDS = [
    ['设备制造商', 'make'],
    ['设备型号', 'model'],
    ['色彩空间', 'colorSpace'],
    ['颜色描述文件', 'profile'],
    ['焦距', 'focalLength'],
    ['Alpha 通道', 'alpha'],
    ['红眼', 'redEye'],
    ['测光模式', 'metering'],
    ['光圈数', 'aperture'],
    ['曝光程序', 'exposureProgram'],
    ['曝光时间', 'exposureTime'],
  ]

  function renderInfo(photo) {
    const meta =
      (typeof EXIF_DATA !== 'undefined' && EXIF_DATA[photo.file]) || {}
    lbInfoTitle.textContent = photo.title || photo.file
    lbInfoList.replaceChildren()

    const rows = [['拍摄日期', meta.date], ...EXIF_FIELDS.map(([label, key]) => [label, meta[key]])]
    rows.forEach(([label, value]) => {
      if (!value) return
      const row = document.createElement('div')
      row.className = 'lb-info-row'
      const key = document.createElement('span')
      key.className = 'lb-info-key'
      key.textContent = label
      const val = document.createElement('span')
      val.className = 'lb-info-val'
      val.textContent = value
      row.append(key, val)
      lbInfoList.appendChild(row)
    })

    lbInfo.hidden = !lbInfoList.children.length
  }

  function render() {
    const photo = photos[current]
    lbFig
      .querySelectorAll('img, video')
      .forEach((el) => {
        if (el.tagName === 'VIDEO') el.pause()
        el.remove()
      })

    if (photo.video) {
      const v = document.createElement('video')
      v.src = `photos/${photo.video}`
      v.muted = true
      v.loop = true
      v.autoplay = true
      v.playsInline = true
      v.setAttribute('playsinline', '')
      lbFig.insertBefore(v, lbFig.querySelector('figcaption'))
    } else {
      const img = document.createElement('img')
      img.alt = photo.title || ''
      showImage(img, photo.file)
      lbFig.insertBefore(img, lbFig.querySelector('figcaption'))
    }

    lbIndex.textContent = `${current + 1} / ${photos.length}`
    renderInfo(photo)
  }

  function openLightbox(i) {
    current = i
    render()
    lightbox.hidden = false
    document.body.classList.add('lb-open')
  }

  function closeLightbox() {
    lightbox.hidden = true
    document.body.classList.remove('lb-open')
    lbFig.querySelectorAll('video').forEach((v) => v.pause())
  }

  function step(delta) {
    current = (current + delta + photos.length) % photos.length
    render()
  }

  document.getElementById('lb-close').addEventListener('click', closeLightbox)
  document.getElementById('lb-prev').addEventListener('click', () => step(-1))
  document.getElementById('lb-next').addEventListener('click', () => step(1))
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lbFig) closeLightbox()
  })
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return
    if (e.key === 'Escape') closeLightbox()
    if (e.key === 'ArrowLeft') step(-1)
    if (e.key === 'ArrowRight') step(1)
  })
})()
