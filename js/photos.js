/* ============================================================
 * 照片清单 —— 在这里维护内容
 *
 * 瀑布流按这个数组的顺序展示（页面会再按拍摄时间排序）。
 *
 * 普通照片：
 *   { file: 'xxx.jpg', title: '标题' }
 *
 * iPhone 原片为 HEIC，浏览器兼容不佳，上线前用
 * scripts/to-jpg.sh 转成同名 JPG 再写进清单；HEIC 原片保留。
 *
 * 苹果实况照片（JPG + 同名 H.264 MOV 两个文件都放进 photos/）：
 *   { file: 'IMG_6096.jpg', video: 'IMG_6096-h264.mov', title: '标题' }
 *   ※ 桌面悬停播放实况；MOV 用 H.264 编码，所有浏览器都能播。
 *
 * 注意：每一条都用 { } 包住、末尾加逗号；括号不配对会让整页空白。
 * ============================================================ */

const ITEMS = [
  { file: 'IMG_6096.jpg', video: 'IMG_6096-h264.mov', title: 'IMG 6096' },
  { file: 'IMG_5986.jpg', title: 'IMG 5986' },
  { file: 'IMG_5984.jpg', title: 'IMG 5984' },
  { file: 'IMG_5983.jpg', title: 'IMG 5983' },
  { file: 'IMG_5980.jpg', title: 'IMG 5980' },
  { file: 'IMG_5977.jpg', title: 'IMG 5977' },
  { file: 'IMG_4978.jpg', title: 'IMG 4978' },
  { file: 'IMG_4977.jpg', title: 'IMG 4977' },
  { file: 'IMG_3943.jpg', title: 'IMG 3943' },
  { file: 'IMG_3942.jpg', title: 'IMG 3942' },
  { file: 'IMG_3939.jpg', title: 'IMG 3939' },
  { file: 'IMG_3422.jpg', title: 'IMG 3422' },
  { file: 'IMG_2914.jpg', title: 'IMG 2914' },
  { file: 'IMG_2912.jpg', title: 'IMG 2912' },
  { file: 'IMG_2909.jpg', title: 'IMG 2909' },
  { file: '8863.JPG' },
  { file: 'IMG_4538.jpg', title: 'IMG 4538' },
]
