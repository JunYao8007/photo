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
  { file: 'IMG_0283.jpg', title: 'IMG 0283' },
  { file: 'IMG_1019.jpg', title: 'IMG 1019' },
  { file: 'IMG_1272.jpg', title: 'IMG 1272' },
  { file: 'IMG_1649.jpg', title: 'IMG 1649' },
  { file: 'IMG_1865.jpg', title: 'IMG 1865' },
  { file: 'IMG_1865-2.jpg', title: 'IMG 1865-2' },
  { file: 'IMG_4125.jpg', title: 'IMG 4125' },
  { file: 'IMG_4126.jpg', title: 'IMG 4126' },
  { file: 'IMG_4569.jpg', title: 'IMG 4569' },
  { file: 'IMG_5604.jpg', title: 'IMG 5604' },
  { file: 'IMG_6361.jpg', title: 'IMG 6361' },
  { file: 'IMG_6411.jpg', title: 'IMG 6411' },
  { file: 'IMG_6471.jpg', title: 'IMG 6471' },
  { file: 'IMG_6558.jpg', title: 'IMG 6558' },
  { file: 'IMG_6653.jpg', title: 'IMG 6653' },
  { file: 'IMG_3779.jpg', title: 'IMG 3779' },
  { file: 'IMG_3785.jpg', title: 'IMG 3785' },
  { file: 'IMG_3826.jpg', title: 'IMG 3826' },
  { file: 'IMG_3910.jpg', title: 'IMG 3910' },
]
