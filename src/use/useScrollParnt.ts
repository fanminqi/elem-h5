//从当前元素往上找第一个 overflow 为 scroll/auto/overlay 的父节点，作为滚动容器。
import type { Ref } from 'vue'
import { onMounted, ref } from 'vue'
type ScrollElement = HTMLElement | Window
//定义 TypeScript 类型别名ScrollElement，表示滚动元素可以是HTMLElement（DOM 元素）或Window（浏览器窗口）。

const defaultRoot = window
//定义默认的根元素为浏览器的window对象（当找不到其他滚动父元素时使用）。
const overflowScrollReg = /scroll|auto|overlay/i
//定义正则表达式，用于匹配 CSS 的overflow-y属性值是否为scroll、auto或overlay（表示元素可滚动），i表示忽略大小写。
function isElement(node: Element) {
  const ELEMENT_NODE_TYPE = 1
  return node.tagName !== 'HTML' && node.tagName !== 'BODY' && node.nodeType === ELEMENT_NODE_TYPE
} //定义工具函数isElement：判断节点是否为有效 DOM 元素（排除<html>、<body>标签）。

function getScrollElement(el: Element, root: ScrollElement) {
  let node = el
  while (node && node !== root && isElement(node)) {
    const { overflowY } = window.getComputedStyle(node)
    if (overflowScrollReg.test(overflowY)) {
      //如果overflow-y值匹配可滚动的正则表达式，返回当前节点（找到可滚动父元素）。
      return node
    }
    node = node.parentNode as Element
    //否则，将node更新为父节点，继续向上查找。
  }
  return root
  //循环结束后未找到可滚动父元素，返回根元素root（默认是window）。
} //定义核心函数getScrollElement：从指定元素向上查找第一个可滚动的父元素。

export function useScrollParent(el: Ref<Element>, root: ScrollElement = defaultRoot) {
  const scrollParent = ref()
  onMounted(() => {
    if (el.value) {
      scrollParent.value = getScrollElement(el.value, root)
    }
  })
  return scrollParent
} //获取元素的滚动父元素。   参数：
// el：目标元素的响应式引用
// root：根元素（可选，默认是window）
