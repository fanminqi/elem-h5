//实现搜索页面展示与否的钩子
import { ref } from 'vue'
import type { Ref } from 'vue' //Ref 是 Vue 中定义的泛型接口，用于描述 ref 创建的响应式对象的类型
export function useToggle(initState: boolean): [Ref<boolean>, () => void] {
  const state = ref(initState) //用 ref 函数将传入的初始状态 initState 包装为响应式对象 state
  const toggle = function () {
    state.value = !state.value //此时 state 是一个响应式对象，其 value 属性存储实际的布尔值（如 state.value = true），当 value 变化时，依赖它的组件会自动更新。
  }
  return [state, toggle]
}
