//避免搜索框的多次请求的钩子
import type { Ref } from 'vue'
import { onUnmounted, ref, watch } from 'vue'
export function useDebounce<T>(value: Ref<T>, delay: number) {
  const debounceValue = ref(value.value)
  let timer: number | null = null
  const unwatch = watch(value, (nv) => {
    if (timer) {
      //先检查是否有活跃的定时器：
      clearTimeout(timer) //如果有（timer 不为 null），则清除该定时器，取消即将执行的原函数 fn。
    }
    timer = setTimeout(() => {
      debounceValue.value = nv
    }, delay)
  })

  onUnmounted(() => {
    unwatch()
  }) //组件卸载时，停止内部 watch，避免内存泄漏。
  return debounceValue
}
