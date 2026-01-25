import { createNamespace } from '@/utils/creat' //生成组件名和 BEM 样式函数。
import { defineComponent, ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { clamp } from '@/utils/format'
import { doubleRaf } from '@/utils/raf' //连续两帧的 requestAnimationFrame，用来等待一次渲染后再执行某些逻辑
import { useChildren, type NotNullChild } from '@/use/useChildren'
const [name, bem] = createNamespace('swipe') //根据“swipe”生成组件名和一个 BEM 辅助函数 bem，方便统一类名。
export const SWIPE_KEY = Symbol(name) //定义一个 Symbol，作为 provide/inject 的 key，用于 Swipe 容器与子项之间通信。
export type SwipeState = {
  rect: { width: number; height: number } | null //存储轮播容器（最外层 DOM 元素）的宽高信息。
  width: number //轮播容器的宽度
  height: number //轮播容器的高度
  offset: number //轨道（滑动容器）的偏移量，决定当前显示的滑块位置。
  active: number //当前激活的滑块索引
  swiping: boolean //标识是否处于 “校正位置” 状态,（通常在用户滑动或循环切换时临时为 true）
} //声明一个类型，描述 Swipe 组件内部维护的状态
export default defineComponent({
  //开始定义组件。
  name, //组件名使用前面生成的 name
  props: {
    autoplay: {
      type: Number,
      default: 0,
    }, //自动轮播间隔（毫秒），0 表示关闭。
    duration: {
      type: Number,
      default: 500,
    }, //过渡动画时长。
    loop: {
      type: Boolean,
      default: true,
    }, // 是否循环播放。
    showIndicators: {
      type: Boolean,
      default: true,
    }, //是否展示指示器
    vertical: {
      type: Boolean,
      default: false,
    }, //是否垂直方向滚动。
  },
  setup(props, { slots }) {
    //可从 props 取配置，从 slots 取子节点。
    const root = ref()
    const track = ref() //root、track 分别指向外层容器和内部滑动轨道的 DOM。
    const state = reactive<SwipeState>({
      rect: null,
      offset: 0,
      width: 0,
      height: 0,
      active: 0,
      swiping: false,
    }) //初始化状态对象
    const { children, linkChildren } = useChildren(SWIPE_KEY)
    const count = computed(() => children.length) //计算属性：当前滑块数量。
    const size = computed(() => state[props.vertical ? 'height' : 'width']) //根据方向（横/竖）决定单个滑块所需的主轴尺寸
    const trackSize = computed(() => count.value * size.value) //整个轨道的长度 = 单个滑块尺寸 × 个数。
    const trackStyle = computed(() => {
      const mainAxis = props.vertical ? 'height' : 'width' //确定主轴方向
      const style = {
        transitionDuration: `${state.swiping ? 0 : props.duration}`, //控制轨道滑动时的动画时长 如果正处于“校正位置”阶段（swiping = true），就禁用动画，否则使用 props.duration。
        transform: `translate${props.vertical ? 'Y' : 'X'}(${state.offset}px)`, //沿 X 或 Y 轴平移 state.offset 像素，实现滚动。实时更新轨道位置，最终实现滑块的平滑切换效果。
        [mainAxis]: `${trackSize.value}px`, //动态设置轨道在主轴方向上的总长度
      }
      return style
    }) //根据状态和方向，响应式计算 动态生成轨道的内联样式
    //核心作用是根据组件状态（如滑动方向、偏移量、动画状态）实时调整轨道的布局和动画效果，实现轮播的视觉交互。

    const minOffset = computed(() => {
      if (state.rect) {
        //判断容器尺寸是否已获取 只有当容器尺寸已初始化（非 null）时，才能计算最小偏移量。
        const base = props.vertical ? state.rect.height : state.rect.width //根据滚动方向（vertical 属性），确定基准尺寸
        return base - trackSize.value //计算最小偏移量
        //轨道最多只能向左滚动最小偏移量，此时最后一个滑块刚好完全显示在容器中，再往左滚动就会超出边界（露出空白）。
      }
      return 0
    }) //计算可滚动的最小偏移量（负值）。确保不会超出轨道范围，用于循环/边界判断。

    const activeIndicator = computed(() => {
      return (state.active + count.value) % count.value
    })
    const getTargetActive = (pace: number) => {
      //参数 pace：表示滚动的 “步长”，即需要切换的滑块数量。
      const { active } = state // 当前激活的滑块索引
      if (pace) {
        // 如果传入了滚动步长（非0）
        if (props.loop) {
          // 循环模式下：允许索引暂时越界（后续会通过correctPosition校正）
          return clamp(active + pace, -1, count.value)
        }
        // 非循环模式下：严格限制在[0, 滑块数量-1]范围内
        return clamp(active + pace, 0, count.value - 1)
      }
      // 如果步长为0，返回当前激活的索引
      return active
    } //根据滚动步长（pace）计算目标滑块的索引

    const getTargetOffset = (targetActive: number, offest = 0) => {
      const currentPosition = targetActive * size.value //计算目标滑块的基准位置 即targetActive 对应的滑块，相对于轨道起点的距离。
      const targetOffset = offest - currentPosition
      return targetOffset
    } //根据目标滑块索引（targetActive）计算轨道需要滚动的偏移量，它是连接 “滑块索引” 和 “视觉滚动效果” 的关键，决定了轨道需要

    const move = ({ pace = 0, offset = 0 }) => {
      // 如果只有1个或0个滑块，无需滚动，直接返回
      if (count.value <= 1) {
        return
      }

      // 1. 计算目标滑块索引
      const targetActive = getTargetActive(pace)

      // 2. 计算目标轨道偏移量
      const targetOffset = getTargetOffset(targetActive, offset)

      // 3. 循环模式下的特殊处理（无缝滚动过渡）
      if (props.loop) {
        // 正向滚动（从左向右滚）时，处理第一个滑块的偏移补位
        if (children[0] && targetOffset !== minOffset.value) {
          const outRightBound = targetOffset < minOffset.value
          // 当第一个滑块超出右边界时，将其移动到轨道末尾（实现无缝循环）
          children[0].setOffset(outRightBound ? trackSize.value : 0)
        }

        // 反向滚动（从右向左滚）时，处理最后一个滑块的偏移补位
        if (children[count.value - 1] && targetOffset !== 0) {
          const onLeftBound = targetOffset > 0
          // 当最后一个滑块超出左边界时，将其移动到轨道开头（实现无缝循环）
          // ;(children[count.value - 1] as NotNullChild).setOffset(onLeftBound ? -trackSize.value : 0)
        }
      }

      // 4. 更新组件状态，触发轨道滚动
      state.active = targetActive
      state.offset = targetOffset
    }

    const correctPosition = () => {
      state.swiping = true // 进入校正状态，临时禁用过渡动画
      // 处理“向前滚动越界”（如从第一个滑块继续向前滚）
      if (state.active <= -1) {
        move({ pace: count.value }) // 向前跳转 count.value 个滑块（回到最后一个有效滑块）
      }
      // 处理“向后滚动越界”（如从最后一个滑块继续向后滚）
      else if (state.active >= count.value) {
        move({ pace: -count.value }) // 向后跳转 count.value 个滑块（回到第一个有效滑块）
      }
    }

    const next = () => {
      correctPosition() // 先校正当前可能的越界位置
      doubleRaf(() => {
        state.swiping = false // 恢复动画效果
        move({ pace: 1 }) // 滚动到下一个滑块
      })
    }

    let timeout: number
    const stopAutoPlay = () => clearTimeout(timeout) //停止当前正在运行的自动播放定时器。
    const autoplay = () => {
      stopAutoPlay() // 先清除已有定时器，避免重复触发
      // 只有当自动播放间隔>0且滑块数量>1时，才启动自动播放
      if (props.autoplay > 0 && count.value > 1) {
        timeout = setTimeout(() => {
          next() // 切换到下一个滑块
          autoplay() // 递归调用，重新设置定时器，形成循环
        }, props.autoplay) // 间隔时间由 props.autoplay 决定（毫秒）
      }
    } //每间隔 props.autoplay 毫秒自动切换一次滑块” 的循环效果

    const init = () => {
      //初始化函数
      // 主要作用是在组件挂载后获取容器尺寸、初始化核心状态，并启动自动播放功能，为轮播的正常运行提供基础参数。
      if (!root.value) return // 若容器DOM未获取到，直接退出
      // 通过 offsetWidth 和 offsetHeight 获取容器的实际宽高（包含内容、内边距和边框，不包含外边距）。
      const rect = {
        width: root.value?.offsetWidth,
        height: root.value?.offsetHeight,
      }
      // 将容器尺寸存入响应式状态 state 中，供后续的计算属性（如 size、trackSize、minOffset）使用。
      state.rect = rect
      state.width = rect.width
      state.height = rect.height
      // 启动自动播放
      autoplay()
    }

    const renderDot = (_: string, index: number) => {
      //渲染单个小点：根据是否激活，添加 active 修饰类
      const active = index === activeIndicator.value //正在展示
      return <i class={bem('indicators', { active })}></i>
    }
    //指示器组件
    const renderIndicator = () => {
      if (props.showIndicators) {
        return <div class={bem('indicators')}>{Array(count.value).fill('').map(renderDot)}</div>
      }
    }

    linkChildren({
      size,
      props,
    })
    onMounted(init) //在组件挂载完成后执行 init 函数。
    onBeforeUnmount(stopAutoPlay)
    watch(() => props.autoplay, autoplay)

    return () => (
      <div ref={root} class={bem()}>
        <div ref={track} style={trackStyle.value} class={bem('track')}>
          {slots.default?.()}
        </div>
        {renderIndicator()}
      </div>
    )
  },
})
