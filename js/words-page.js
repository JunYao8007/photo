/* 短文列表页：按日期倒序展示，滚动翻页（每页 6 篇） */

(function () {
  const list = document.getElementById('words-list')
  const emptyTip = document.getElementById('words-empty')
  const countEl = document.getElementById('words-count')
  const loadMoreWrap = document.getElementById('load-more-wrap')
  const loadMoreBtn = document.getElementById('load-more')
  const endTip = document.getElementById('end-tip')
  const sentinel = document.getElementById('sentinel')

  const PAGE_SIZE = 6

  /* 语法兜底 */
  if (typeof WORDS === 'undefined') {
    emptyTip.hidden = false
    emptyTip.textContent = '短文清单 js/words.js 有语法错误：请检查括号和逗号是否配对'
    return
  }

  /* 按日期从新到旧排序 */
  const sorted = [...WORDS].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  let shown = 0

  function renderWord(w) {
    list.appendChild(buildWordItem(w))
  }

  function updateMoreUI() {
    const done = shown >= sorted.length
    loadMoreWrap.hidden = done || !sorted.length
    endTip.hidden = !done || !sorted.length
    if (done) observer.disconnect()
  }

  function renderNextPage() {
    sorted.slice(shown, shown + PAGE_SIZE).forEach(renderWord)
    shown = Math.min(shown + PAGE_SIZE, sorted.length)
    updateMoreUI()
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && shown < sorted.length) renderNextPage()
    },
    { rootMargin: '300px' },
  )

  if (!sorted.length) {
    emptyTip.hidden = false
    countEl.textContent = '共 0 篇'
  } else {
    countEl.textContent = `共 ${sorted.length} 篇`
    renderNextPage()
  }

  observer.observe(sentinel)
  loadMoreBtn.addEventListener('click', renderNextPage)

  document.getElementById('year').textContent = new Date().getFullYear()
})()
