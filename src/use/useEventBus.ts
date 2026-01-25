//这是典型的「惰性单例模式」—— 只有第一次调用函数时才创建实例，后续调用直接返回已创建的实例。
//为什么要单例：保证项目中所有地方使用的是同一个事件总线实例，
// 这样不同组件才能通过 eventBus 互相通信（如果多实例，组件 A 发的事件，组件 B 收不到）。
import { EventEmitter } from '@/utils/event'
let eventBus: EventEmitter
export function useEventBus() {
  if (!eventBus) {
    eventBus = new EventEmitter()
  }
  return eventBus
}
