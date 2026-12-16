/* 核心：照片数据排序 + 图片兼容显示 + 灯箱 + 首页短文，零依赖
 * 各视图（列表 / 目录 / 随机 / 轮播）的渲染见 views.js */

(function () {
  /* 清单文件语法出错时给出提示，避免整页空白 */
  if (typeof ITEMS === 'undefined') {
    const countEl = document.getElementById('photo-count')
    if (countEl) countEl.textContent = '清单文件 js/photos.js 有语法错误'
    return
  }

  /* 按 EXIF 拍摄时间从新到旧排序；没有拍摄时间的条目排在最后 */
  const shootDate = (item) =>
    (typeof EXIF_DATA !== 'undefined' && EXIF_DATA[item.file]?.date) || ''
  const sortedItems = [...ITEMS].sort((a, b) =>
    shootDate(b).localeCompare(shootDate(a)),
  )
  const photos = sortedItems.filter((item) => item.file)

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

  /* ---------- 首页短文栏：最新 1 篇（按日期倒序） ---------- */
  const latestWords = document.getElementById('latest-words')
  if (latestWords && typeof WORDS !== 'undefined') {
    const sortedWords = [...WORDS].sort((a, b) =>
      (b.date || '').localeCompare(a.date || ''),
    )
    sortedWords.slice(0, 1).forEach((w) => {
      latestWords.appendChild(buildWordItem(w))
    })
  }

  /* ---------- 灯箱 ---------- */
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

  const countEl = document.getElementById('photo-count')
  if (countEl) countEl.textContent = `共 ${photos.length} 帧`
  document.getElementById('year').textContent = new Date().getFullYear()

  /* 供其他视图模块复用：照片数据、灯箱、图片显示、日期 */
  window.PhotoApp = {
    photos,
    openLightbox,
    showImage,
    dateOf(file) {
      return (typeof EXIF_DATA !== 'undefined' && EXIF_DATA[file]?.date) || ''
    },
  }
})()
