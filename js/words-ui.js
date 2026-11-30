/* 短文条目渲染（首页与短文页共用）：头像 + 名字 + 日期 + 文字气泡 */

function buildWordItem(w) {
  const author = typeof AUTHOR !== 'undefined' ? AUTHOR : ''
  const avatar = typeof AVATAR !== 'undefined' ? AVATAR : ''
  const shortDate = (w.date || '').slice(5).replace('-', '/')

  const el = document.createElement('article')
  el.className = 'word-item frame-enter'

  const avatarHtml = avatar
    ? `<img class="w-avatar" src="${avatar}" alt="" />`
    : `<span class="w-avatar">${author ? author.charAt(0).toUpperCase() : '·'}</span>`

  el.innerHTML = `
    ${avatarHtml}
    <div class="w-main">
      <div class="w-head">
        <span class="w-name">${author}</span>
        ${shortDate ? `<span class="w-date">${shortDate}</span>` : ''}
      </div>
      <div class="w-body">
        ${(Array.isArray(w.text) ? w.text : [w.text])
          .map((p) => `<p>${p}</p>`)
          .join('')}
      </div>
    </div>
  `
  return el
}
