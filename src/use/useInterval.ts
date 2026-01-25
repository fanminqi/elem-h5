import { onUnmounted } from 'vue'
export function useInterval(fn: () => void, delay: number) {
  //调用 useInterval(fn, delay) 时，它会立刻启用一个 setInterval，每隔 delay 毫秒执行一次传进来的 fn。
  const timer = setInterval(() => {
    fn()
  }, delay)
  const clear = () => {
    clearInterval(timer)
  }

  onUnmounted(clear) //确保组件销毁时自动清掉定时器，避免组件卸载后还在不断执行回调造成内存泄漏
  //onUnmounted 是 Vue 组合式 API 里的生命周期钩子，用来在组件被卸载时执行一些清理动作
  return clear
}

//1 内部还是调用 setInterval；
//2 用 Vue 的 onUnmounted 钩子，把清除函数 clearInterval 绑定到组件销毁时自动执行。
//这样组件不在了，计时器也会被清掉。
//同时它返回 clear 函数，你如果想提前停掉定时器，也只要调用这个返回值即可。
