/* ============================================================
 * 照片清单 —— 在这里维护内容
 *
 * 瀑布流按这个数组的顺序展示。
 *
 * 普通照片：
 *   { file: 'xxx.jpg', title: '标题' }
 *
 * HEIC 照片（iPhone 原片直接放，全浏览器自动兼容）：
 *   { file: 'IMG_5986.HEIC', title: '标题' }
 *
 * 苹果实况照片（HEIC/JPG + 同名 MOV 两个文件都放进 photos/）：
 *   { file: 'IMG_5986.HEIC', video: 'IMG_5986.mov', title: '标题' }
 *   ※ 桌面悬停播放实况；MOV 建议用「兼容性最好」方式从照片 App
 *     导出（H.264 编码），所有浏览器都能播；HEVC 编码的 MOV 只有
 *     Safari 能播。
 *
 * 注意：每一条都用 { } 包住、末尾加逗号；括号不配对会让整页空白。
 * ============================================================ */

const ITEMS = [
  { file: 'IMG_6096.HEIC', video: 'IMG_6096-h264.mov', title: 'IMG 6096' },
  { file: 'IMG_5986.HEIC', title: 'IMG 5986' },
  { file: 'IMG_5984.HEIC', title: 'IMG 5984' },
  { file: 'IMG_5983.HEIC', title: 'IMG 5983' },
  { file: 'IMG_5980.HEIC', title: 'IMG 5980' },
  { file: 'IMG_5977.HEIC', title: 'IMG 5977' },
  { file: 'IMG_4978.HEIC', title: 'IMG 4978' },
  { file: 'IMG_4977.HEIC', title: 'IMG 4977' },
  { file: 'IMG_3943.HEIC', title: 'IMG 3943' },
  { file: 'IMG_3942.HEIC', title: 'IMG 3942' },
  { file: 'IMG_3939.HEIC', title: 'IMG 3939' },
  { file: 'IMG_3422.HEIC', title: 'IMG 3422' },
  { file: 'IMG_2914.HEIC', title: 'IMG 2914' },
  { file: 'IMG_2912.HEIC', title: 'IMG 2912' },
  { file: 'IMG_2909.HEIC', title: 'IMG 2909' },
  { file: '8863.JPG' },
  { file: 'IMG_4538.HEIC', title: 'IMG 4538' },
]
