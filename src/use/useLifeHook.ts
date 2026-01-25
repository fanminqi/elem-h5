//这段代码的核心是对 Vue 生命周期钩子做 “队列化封装”：
// 把 “多次注册同生命周期” 改为 “注册一次 + 批量执行队列”；
// 对外暴露和原生生命周期同名的函数，保持使用习惯不变；
// 简化清理逻辑的管理，尤其适合组件中有多个副作用需要清理的场景（如定时器、事件监听、请求取消等）。
import { onUnmounted as _onUnmounted } from 'vue'
type Hook = () => void
//定义基础类型：Hook 是 “无参数、无返回值的函数”，对应生命周期的回调函数类型（比如 onUnmounted(() => {}) 里的回调）。
type LifeHook = (hook: Hook) => any
//定义生命周期钩子的类型：LifeHook 是 “接收 Hook 类型参数的函数”，对应 Vue 原生生命周期钩子的结构（比如 onUnmounted(hook)）。
interface IHookItem {
  hooks: LifeHook // 对应 Vue 原生生命周期钩子（比如 _onUnmounted）
  queue: Hook[] // 存储该生命周期要执行的所有回调队列
}

const hookMap: Record<string, IHookItem> = {
  onUnmounted: {
    hooks: _onUnmounted, // 绑定 Vue 原生的 onUnmounted 钩子
    queue: [], // 初始化空队列，用于存卸载回调
  },
}

export function useLifeHook() {
  const keys = Object.keys(hookMap)
  //获取 hookMap 的所有键（目前只有 onUnmounted），后续遍历处理每个生命周期
  return keys.reduce(
    (p, key) => {
      // 第一步：获取当前生命周期对应的 IHookItem（比如 onUnmounted 对应的 { hooks: _onUnmounted, queue: [] }）
      const hookItem = hookMap[key]

      // 第二步：注册原生生命周期钩子，回调是“批量执行队列里的所有函数”
      hookItem.hooks(() => {
        hookItem.queue.forEach((v) => v()) // 组件卸载时，遍历队列执行所有回调
      })

      // 第三步：返回新的对象，为当前生命周期（如 onUnmounted）绑定“添加回调到队列”的逻辑
      return {
        ...p, // 合并之前的生命周期（扩展多个时有用）
        [key]: (hook: Hook) => {
          // 比如 key=onUnmounted，这个函数就是对外暴露的 onUnmounted
          hookItem.queue.push(hook) // 把外部传入的回调添加到队列
        },
      }
    },
    {} as Record<string, LifeHook>, // reduce 的初始值：空对象，类型约束为“生命周期名 → LifeHook”
  )
}
