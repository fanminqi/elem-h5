//预创建指定数量的动画元素（如购物车小球），维护 “闲置 / 使用中” 状态；
// 点击触发动画时，从闲置元素中选一个，绑定触发元素的 DOM；
// 基于触发元素的位置计算动画初始位置，通过 CSS transform 实现 “从触发位置飞到目标位置” 的动画；
// 动画完成后清理状态，元素可复用，避免重复创建 DOM；
// 结合 Vue 的 Transition 钩子和自定义生命周期 / 超时器，保证动画流畅且无内存泄漏。
import { ref } from 'vue'
import { useLifeHook } from './useLifeHook'
import { useTimeout } from './useTimeout'
interface IEnterItem {
  //约束“入场动画元素”的结构
  isShown: boolean
  el: HTMLElement // 存储元素对应的DOM节点引用
}

export function useTransition(count = 10) {
  // 导出组合式函数，默认创建10个动画元素
  const { onUnmounted } = useLifeHook() // 从自定义生命周期钩子中解构出onUnmounted（组件卸载钩子）
  // 内部工具函数：创建指定数量的动画元素配置项
  const createItems = (_count: number) => {
    const result = [] // 初始化空数组，存储元素配置
    for (let i = 0; i < _count; i++) {
      // 循环创建_count个元素
      result.push({
        // 每个元素的初始配置
        isShown: false, // 初始隐藏
        el: {} as HTMLElement, // 初始为空对象，后续赋值为真实DOM
      })
    }
    return result // 返回创建好的元素列表
  }
  const items = ref(createItems(count)) // 创建响应式的元素列表（Vue响应式，变化会触发视图更新）
  const enteredItems = [] as IEnterItem[] // 普通数组：存储正在执行入场动画的元素（非响应式，仅逻辑控制

  const start = (el: HTMLElement) => {
    // start方法：触发动画，参数是要执行动画的DOM元素
    const item = items.value.find((v) => !v.isShown) // 从响应式列表中找第一个“未显示”的元素（避免重复触发）
    if (item) {
      // 找到可用元素才执行
      item.isShown = true // 标记为“显示中”，避免被重复选中
      item.el = el // 绑定触发动画的DOM元素（用于后续计算位置）
      enteredItems.push(item) // 加入“正在入场”队列
    }
  }

  const beforeEnter = (el: Element) => {
    // Vue Transition的beforeEnter钩子：动画执行前初始化样式
    // 取“正在入场”队列的最后一个元素（刚通过start激活的元素）
    const item = enteredItems[enteredItems.length - 1]
    const rect = item.el.getBoundingClientRect() // 获取DOM元素的位置信息（相对于视口）
    // 计算动画初始位置的偏移量：
    const x = rect.left - 32 // 水平偏移：元素左边界向左偏移32px（适配购物车位置）
    const y = -(window.innerHeight - rect.top - 22) // 垂直偏移：向上偏移到视口顶部附近
    // 设置动画初始位置：垂直方向偏移y像素（先把元素放到起点）
    ;(el as HTMLElement).style.transform = `translate3d(0, ${y}px, 0)`
    // 找到元素内部的.inner子元素（小球本体）
    const inner = el.getElementsByClassName('inner')[0] as HTMLElement
    if (inner) {
      // 设置.inner的初始水平偏移（配合垂直偏移，定位到触发动画的按钮位置）
      inner.style.transform = `translate3d(${x}px, 0, 0)`
    }
  }

  const enter = (el: Element, done: () => void) => {
    // Vue Transition的enter钩子：执行动画
    // 监听transitionend事件：动画结束后调用done，通知Vue动画完成
    el.addEventListener('transitionend', done)
    // 调用自定义的useTimeout（带卸载清理的超时器），延迟执行样式更新（触发动画）
    useTimeout(
      () => {
        // 重置动画元素的位置到(0,0)（即目标位置，如购物车图标处）
        ;(el as HTMLElement).style.transform = `translate3d(0, 0, 0)`
        const inner = el.getElementsByClassName('inner')[0] as HTMLElement
        if (inner) {
          // 重置.inner的位置到(0,0)，完成从起点到终点的过渡
          inner.style.transform = `translate3d(0, 0, 0)`
        }
      },
      undefined, // 超时时间：默认立即执行（仅利用useTimeout的清理能力）
      onUnmounted, // 传入卸载钩子：组件卸载时清理超时器，避免内存泄漏
    )
  }

  const afterEnter = (el: Element) => {
    // Vue Transition的afterEnter钩子：动画完成后清理
    const item = enteredItems.shift() // 从“正在入场”队列中移除第一个元素（先进先出）
    if (item) {
      item.isShown = false // 标记为“未显示”，放回闲置队列，可复用
    }
    ;(el as HTMLElement).style.display = 'none' // 隐藏动画元素，避免占用布局
  }

  return {
    items,
    start,
    beforeEnter,
    enter,
    afterEnter,
  }
}
