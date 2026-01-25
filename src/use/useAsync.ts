//处理异步操作的钩子
import type { UnwrapRef } from 'vue' //TypeScript 类型，用于处理 Vue 响应式数据的 “解包” 逻辑
import { ref } from 'vue'
// immediate 默认为 true，这样只传两个参数也不会有类型错误
export function useAsync<T>(asyncFn: () => Promise<T>, initValue: T, immediate = true) {
  const pending = ref(false) //用于标记异步操作是否正在进行 true 表示 “加载中”，false 表示 “加载完成 / 未开始
  const data = ref(initValue) //用于存储异步操作的结果数据。
  const error = ref(null) //存储异步操作的错误信息
  const execute = function () {
    //用于触发异步操作
    pending.value = true //：将 pending 设为 true，标记 “异步操作开始执行
    error.value = null //清空 error（避免残留之前的错误信息
    return asyncFn() //执行传入的异步函数 asyncFn，并返回其 Promise 实例。
      .then((res) => {
        //对 asyncFn 返回的 Promise 调用 .then 方法，处理成功回调
        data.value = res as UnwrapRef<T>
        pending.value = false
      })
      .catch((err) => {
        //对 Promise 调用 .catch 方法，处理错误回调
        error.value = err
        pending.value = false
      })
  }
  if (immediate) {
    execute()
  }
  return {
    //函数返回一个对象，包含四个响应式变量 / 函数
    pending,
    data,
    error,
    execute,
  }
}
