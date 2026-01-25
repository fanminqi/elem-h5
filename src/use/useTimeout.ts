import { onUnmounted as _onUnmounted } from 'vue'
export function useTimeout(fn: () => void, delay?: number, onUnmounted = _onUnmounted) {
  const timer = setTimeout(() => {
    fn()
  }, delay)
  const clear = () => {
    clearTimeout(timer)
  }
  //自动清理定时器（核心防内存泄漏）
  onUnmounted(clear)
  return clear
}
