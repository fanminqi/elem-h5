//useCountDown 通过 requestAnimationFrame 实现高性能的倒计时，默认按秒更新，也支持毫秒级刷新；支持外部回调处理进度和结束事件，并提供暂停、重置等控制能力。
import { ref, computed } from 'vue'
import { rAF, cancelRAF } from '@/utils/raf' //对 requestAnimationFrame/cancelAnimationFrame 的封装。
type CurrentTime = {
  // 描述倒计时当前剩余时间的拆解结构
  days: number
  hours: number
  minutes: number
  seconds: number
  milliseconds: number
  total: number
}
type UseCountDownOptions = {
  //描述钩子的配置项：初始总时长、是否精确到毫秒，以及两个回调（时间变化、倒计时结束）。
  time: number //初始总时长
  millisecond?: boolean //是否精确到毫秒
  onChange?: (current: CurrentTime) => void //时间变化
  onFinish?: () => void //倒计时结束
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

//工具函数：把剩余的毫秒数拆成天、时、分、秒、毫秒，并返回一个 CurrentTime 对象。
const parseTime = (time: number) => {
  const days = Math.floor(time / DAY)
  const hours = Math.floor((time % DAY) / HOUR)
  const minutes = Math.floor((time % HOUR) / MINUTE)
  const seconds = Math.floor((time % MINUTE) / SECOND)
  const milliseconds = Math.floor(time % SECOND)

  return {
    days,
    hours,
    minutes,
    seconds,
    milliseconds,
    total: time,
  }
}

const isSameSecond = (time1: number, time2: number) => {
  return Math.floor(time1 / SECOND) === Math.floor(time2 / SECOND)
} //帮助判断两个时间值是否还在同一“秒”，用来避免每一帧都触发 onChange（节流

export function useCountDown(options: UseCountDownOptions) {
  //导出钩子主体，接收前面定义的配置对象。=
  let rafId: number //保存最近一次 requestAnimationFrame 的标识。
  let endTime: number //记录本次倒计时结束的时间戳。
  let counting: boolean //当前是否正在倒计时
  const remain = ref(options.time) //是响应式的剩余毫秒数，初始值取配置里的 time。
  const current = computed(() => parseTime(remain.value)) //根据 remain 实时计算出拆解后的时间对象，供组件使用。
  const pause = () => {
    //暂停倒计时：标记 counting 为 false，并取消当前的动画帧调度。
    counting = false
    cancelRAF(rafId)
  }
  const getCurrentRemain = () => Math.max(endTime - Date.now(), 0) //计算此刻还剩多少毫秒：结束时间减去当前时间，最小值限定为 0。

  const setRemain = (value: number) => {
    remain.value = value
    options.onChange?.(current.value)
    if (value === 0) {
      pause()
      options.onFinish?.()
    }
  } //更新剩余时间并触发回调：写入新的 remain。如果提供了 onChange，就把当前拆解后的时间传过去。如果倒计时归零，先暂停，再触发 onFinish。

  const microTick = () => {
    rafId = rAF(() => {
      if (counting) {
        const remainRemain = getCurrentRemain()
        setRemain(remainRemain)
        if (remain.value > 0) {
          microTick()
        }
      }
    })
  } //精细模式（毫秒级）递归调度 每一帧获取最新剩余时间并更新。只要还在倒计时且未归零，就继续下一帧。
  const macroTick = () => {
    rafId = rAF(() => {
      if (counting) {
        const remainRemain = getCurrentRemain()
        if (!isSameSecond(remainRemain, remain.value) || remainRemain === 0) {
          setRemain(remainRemain)
        } //只有跨秒或者已经归零时才调用 setRemain，减少不必要的更新。
        if (remain.value > 0) {
          macroTick()
        }
      }
    })
  } //秒级模式（默认）递归调度：
  const tick = () => {
    if (options.millisecond) {
      microTick()
    } else {
      macroTick()
    }
  } //根据配置选择毫秒模式或秒模式的调度器。
  const start = () => {
    if (!counting) endTime = Date.now() + remain.value
    counting = true
    tick()
  } //开始倒计时： 如果之前没在倒计时，计算本次结束时间 标记为运行状态，然后启动对应的 tick。
  const reset = (totalTime = options.time) => {
    pause()
    remain.value = totalTime
  } //重置倒计时：先暂停（确保定时器清掉）。把剩余时间重置为传入的 totalTime（默认为初始值）。
  return {
    start,
    pause,
    reset,
    current,
  } //返回给组件使用的 API：start/pause/reset 控制定时器；current 提供可读的剩余时间数据。
}
