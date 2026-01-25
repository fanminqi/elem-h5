//获取元素Rect信息
import type { Ref } from 'vue'
import { unref } from 'vue'
// 从 Vue 中导入unref工具函数：如果参数是 Ref 对象，返回其.value；否则直接返回参数本身（用于统一处理普通值和 Ref 值）。

const isWindow = (val: unknown) => val === window
//定义工具函数isWindow：判断传入的值是否是浏览器的window对象
function makeDOMRect(width: number, height: number) {
  return {
    top: 0,
    left: 0,
    //元素左上角坐标（这里默认 0）
    right: width,
    bottom: height,
    //元素右下角坐标
    width,
    height,
    //元素宽高
  }
} //创建模拟的 DOMRect 对象 （用于兼容非元素 / 窗口的情况），接收宽度和高度参数。

export function useRect(elementOrRef: Element | Window | Ref<Element | Window>) {
  const element = unref(elementOrRef)
  if (isWindow(element)) {
    const { innerWidth, innerHeight } = element as Window
    return makeDOMRect(innerWidth, innerHeight)
  }
  if (element && (element as Element).getBoundingClientRect) {
    //判断element存在且具有getBoundingClientRect方法（即 DOM 元素）。
    return (element as Element).getBoundingClientRect()
    //调用 DOM 元素的getBoundingClientRect()方法，返回真实的元素矩形信息（包含相对于视口的坐标、宽高等）。
  }
  return makeDOMRect(0, 0)
  //如果以上条件都不满足（如 element 为 null/undefined 或非 DOM 元素 / 窗口），返回宽高为 0 的空 Rect 对象
}
//导出核心函数useRect，用于获取元素 / 窗口的矩形信息，参数支持：
// Element：DOM 元素
// Window：浏览器窗口
// Ref<Element | Window>：Vue 响应式引用（指向元素或窗口）
