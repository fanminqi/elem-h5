// 给 requestAnimationFrame 提供一个兼容封装，并附带一个双帧延迟工具：
type RafCallback = Parameters<typeof requestAnimationFrame>[0]
type RafFn = (callback: RafCallback) => number

const fallbackRaf: RafFn = (callback) => setTimeout(callback, 1000 / 60)

export const rAF: RafFn =
  (typeof window !== 'undefined' && window.requestAnimationFrame) || fallbackRaf

export const cancelRAF =
  (typeof window !== 'undefined' && window.cancelAnimationFrame) ||
  function (id: number) {
    clearTimeout(id)
  } //导出 cancelRAF：相对地，优先调用原生 cancelAnimationFrame；若使用的是 setTimeout 模拟，就用 clearTimeout 取消。

export const doubleRaf = (fn: () => void) => {
  rAF(() => rAF(fn))
}
//：通过连续两次 requestAnimationFrame（或模拟）确保回调在“下一帧的下一帧”执行。
// 常用于等待浏览器完成一次布局/重绘后再触发某些逻辑，避免与当前帧的 DOM 更新冲突。
