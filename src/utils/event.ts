type Fn = (...args: any[]) => void
//统一约束事件回调函数的类型，避免重复写冗长的函数类型。
interface Events {
  [name: string]: Fn[]
} //定义事件存储结构的接口 Events
export class EventEmitter {
  events: Events //声明类的实例属性 events，类型为上面定义的 Events 接口
  //用于存储 “事件名 - 回调函数数组” 的映射关系，是事件总线的核心存储容器。
  constructor() {
    this.events = {}
  }
  on(type: string, fn: Fn) {
    if (!this.events[type]) {
      this.events[type] = []
    }
    this.events[type].push(fn)
  }

  off(type: string, fn: Fn) {
    if (!type && !fn) {
      this.events = {}
      return this
    } //如果既不传 type 也不传 fn，直接重置 events 为空对象，解绑所有事件；
    if (type && !fn) {
      this.events[type] = []
      return this
    }
    const events = this.events[type]
    if (!events) {
      return this
    }
    let count = events.length
    while (count--) {
      //倒序遍历（避免正序遍历删除元素后索引错乱）；
      if (events[count] === fn) {
        events.splice(count, 1)
      }
    } //遍历回调数组，移除指定的回调函数
    return this
  }

  emit(type: string, ...args: any[]) {
    const events = this.events[type]
    if (!events) {
      return
    }
    let ret
    for (let i = 0; i < events.length; i++) {
      const fn = events[i]
      if (fn) {
        ret = fn.apply(this, args) as unknown //执行回调函数并传递参数
        //apply：JavaScript 函数的原生方法，作用是指定函数执行时的 this 指向 + 以数组形式传递参数；
        //第一个参数 this：让回调函数 fn 执行时，内部的 this 指向 EventEmitter 实例（而非全局 window 或 undefined）；
        //第二个参数 args：emit 方法接收的剩余参数（...args: any[]），以数组形式传给 fn（比如 emit('cart-add', 1, 2) 会让 fn 接收到参数 1 和 2）；
        if (ret === true) {
          return ret
        }
      }
    }
  }
  destroy() {
    this.events = {}
  }
}
