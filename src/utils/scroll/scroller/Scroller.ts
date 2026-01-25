import { EventEmitter, EventRegister } from '../shared-utils/event'
import type { Options } from '../Options'
import Behavior from './Behavior'
import { createBehaviorOptions } from '../Options'
import createAnimater from '../animator'
import ActionsHandler from '../base/ActionsHanlder'
import ScrollerActions from './Actions'
import type { IPoint } from '../animator'
import { Animater } from '../animator'
import { isSamePoint, isUndef } from '../shared-utils/lang'
import { ease } from '../shared-utils/ease'

const MIN_SCROLL_DISTANCE=1
export default class Scroller {
  hooks
  scrollBehaviorX
  scrollBehaviorY
  animator: Animater
  actionsHandler
  actions
  transitionEndRegister!: EventRegister
  constructor(
    public wrapper: HTMLElement,
    public content: HTMLElement,
    public options: Options,
  ) {
    this.hooks = new EventEmitter(['beforeScroll', 'scrollStart', 'scroll', 'end', 'scrollEnd'])
    const behavior = (options as any).behavior || { top: true, bottom: true, left: true, right: true }
    const { left = true, right = true, top = true, bottom = true } = behavior
    this.scrollBehaviorX = new Behavior(
      wrapper,
      content,
      createBehaviorOptions(options, 'scrollX', [left, right], {
        size: 'width',
      }),
    )
    this.scrollBehaviorY = new Behavior(
      wrapper,
      content,
      createBehaviorOptions(options, 'scrollY', [top, bottom], {
        size: 'height',
      }),
    )
    this.actionsHandler = new ActionsHandler(wrapper)
    this.animator = createAnimater(content)
    this.actions = new ScrollerActions(
      this.scrollBehaviorX,
      this.scrollBehaviorY,
      this.actionsHandler,
      this.animator,
      this.options,
    )
    // 用于处理惯性划动到边缘时，列表回弹效果
    this.registerTransitionEnd()
    this.init()
  }
  private registerTransitionEnd() {
    this.transitionEndRegister = new EventRegister(this.content, [
      {
        name: 'transitionend',
        handler: this.transitionEnd.bind(this),
      },
    ])
  }
  private transitionEnd(e: TransitionEvent) {
    // 如果 transition 动画不是容器触发，或者动画未进行中，则返回
    if (e.target !== this.content || !this.animator.pending) {
      return
    }
    this.animator.transitionTime()
    // 判断当前位置是否越界，如果越界则重置
    if (this.resetPosition(this.options.bounceTime as number, ease.bounce.style)) {
      return
    }
    this.animator.setPending(false)
    this.hooks.emit(this.hooks.eventTypes.scrollEnd, this.getCurrentPos())
  }
  private init() {
    this.bindAnimater()
    this.bindActions()
  }

  private bindAnimater() {
    const hooks = this.animator.hooks
    hooks.on(hooks.eventTypes.translate, (pos: IPoint) => {
      this.updatePositions(pos)
    })
    hooks.on(hooks.eventTypes.move, (pos: IPoint) => {
      this.hooks.emit(this.hooks.eventTypes.scroll, pos)
    })
    hooks.on(hooks.eventTypes.end, (pos: IPoint) => {
      this.animator.setPending(false)
      this.hooks.emit(this.hooks.eventTypes.scrollEnd, pos)
    })
  }
  private bindActions() {
    const hooks = this.actions.hooks
    hooks.on(hooks.eventTypes.start, (pos: IPoint) => {
      this.hooks.emit(this.hooks.eventTypes.beforeScroll, pos)
    })
    hooks.on(hooks.eventTypes.scrollStart, (pos: IPoint) => {
      this.hooks.emit(this.hooks.eventTypes.scrollStart, pos)
    })
    hooks.on(hooks.eventTypes.scroll, (pos: IPoint) => {
      this.hooks.emit(this.hooks.eventTypes.scroll, pos)
    })

    hooks.on(hooks.eventTypes.end, (pos: IPoint) => {
      if (this.hooks.emit(this.hooks.eventTypes.end, pos)) {
        return
      }
      // 判断当前位置是否越界，如果越界则重置
      if (this.resetPosition(this.options.bounceTime as number, ease.bounce.style)) {
        return true
      }
    })
    hooks.on(hooks.eventTypes.scrollEnd, (pos: IPoint, duration: number) => {
      if (this.momentum(pos, duration)) {
        return
      }
      if (this.actions.contentMoved) this.hooks.emit(this.hooks.eventTypes.scrollEnd, pos)
    })
  }
  private resetPosition(time = 0, easing = ease.bounce.style) {
    const { position: x, inBoundary: xInBoundary } = this.scrollBehaviorX.checkInBoundary()
    const { position: y, inBoundary: yInBoundary } = this.scrollBehaviorY.checkInBoundary()
    // 如果都未越界，则返回 false
    if (xInBoundary && yInBoundary) return false
    // 如果越界了，则使用边界动画滚动到边界
    this.scrollTo(x, y, time, easing)
    return true
  }
  private momentum(pos: IPoint, duration: number) {
    const meta = {
      time: 0,
      easing: ease.swipe.style,
      newX: pos.x,
      newY: pos.y,
    }
    // start momentum animation if needed
    const momentumX = this.scrollBehaviorX.end(duration)
    const momentumY = this.scrollBehaviorY.end(duration)

    meta.newX = isUndef(momentumX.destination) ? meta.newX : momentumX.destination
    meta.newY = isUndef(momentumY.destination) ? meta.newY : momentumY.destination
    meta.time = Math.max(momentumX.duration as number, momentumY.duration as number)
    // when x or y changed, do momentum animation now
    if (meta.newX !== pos.x || meta.newY !== pos.y) {
      // change easing function when scroller goes out of the boundary
      if (
        meta.newX > this.scrollBehaviorX.minScrollPos ||
        meta.newX < this.scrollBehaviorX.maxScrollPos ||
        meta.newY > this.scrollBehaviorY.minScrollPos ||
        meta.newY < this.scrollBehaviorY.maxScrollPos
      ) {
        meta.easing = ease.swipeBounce.style
      }
      this.scrollTo(meta.newX, meta.newY, meta.time, meta.easing)
      return true
    }
    return false
  }

  scrollTo(x: number, y: number, time = 0, easing: string = ease.bounce.style) {
    const currentPos = this.getCurrentPos()
    const startPos = {
      x: currentPos.x,
      y: currentPos.y,
    }
    const endPos = {
      x,
      y,
    }
    // 位置未改变，则直接返回
    if (isSamePoint(startPos, endPos)) {
      return
    }
    // 如果移动距离未超过预定值，则直接移动
    const deltaX = Math.abs(endPos.x - startPos.x)
    const deltaY = Math.abs(endPos.y - startPos.y)
    if (deltaX < MIN_SCROLL_DISTANCE && deltaY < MIN_SCROLL_DISTANCE) {
      time = 0
    }
    this.animator.move(endPos, time, easing)
  }
  getCurrentPos() {
    return this.actions.getCurrentPos()
  }

  updatePositions(pos: IPoint) {
    this.scrollBehaviorX.updatePosition(pos.x)
    this.scrollBehaviorY.updatePosition(pos.y)
  }
  destroy() {
    this.hooks.destroy()
    this.actionsHandler.destroy()
    this.animator.destroy()
    this.transitionEndRegister.destroy()
  }
}
