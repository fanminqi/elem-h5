//滚动列表组件
import { createNamespace } from '@/utils/creat'
import { defineComponent, onMounted, ref, nextTick, onUpdated } from 'vue'
//从 Vue 中导入defineComponent的类型定义（TypeScript 特性），用于约束组件定义的类型，确保组件结构符合 Vue 的类型规范。
//nextTick：DOM 更新后的回调
//onUpdated：组件更新后的生命周期钩子
import { Loading as VanLoading } from 'vant'
import { useEventListener } from '@/use/useEventListener'
//引入自定义的事件监听 Hook，用于便捷地添加 / 移除事件监听。
import { useRect } from '@/use/useRect'
//引入自定义的获取 DOM 元素矩形信息的 Hook，返回元素的位置和尺寸信息
import './OpList.scss'
import { useScrollParent } from '@/use/useScrollParnt'
// 引入自定义的获取滚动父元素的 Hook，用于找到元素的可滚动父容器。

const [name, bem] = createNamespace('list')
export default defineComponent({
  //使用defineComponent定义 Vue 组件，TypeScript 下通过该函数可更好地进行类型推导，返回组件配置对象。
  name,
  props: {
    offset: {
      type: Number,
      default: 300,
    }, //触发加载的偏移量（单位 px），默认 300px。
    direction: {
      type: String,
      default: 'down',
    },
    loading: {
      type: Boolean,
    },
    finished: {
      type: Boolean,
    },
    finishedText: {
      type: String,
    },
    loadingText: {
      type: String,
    },
  },
  setup(props, { slots, emit }) {
    //组件的setup函数（Vue 3 组合式 API 核心），接收两个参数 props：父组件传递的属性 { slots }：解构上下文对象中的slots，用于访问父组件传递的插槽内容。
    const root = ref() //创建响应式引用，指向组件根 DOM 元素。
    const placeholder = ref() //创建响应式引用，指向占位 DOM 元素（用于计算滚动位置）。
    const loading = ref(props.loading)
    const scrollParent = useScrollParent(root)
    //调用useScrollParnt获取root元素的可滚动父容器。

    const check = () => {
      //定义核心的check函数：检查是否触发加载条件。
      nextTick(() => {
        //使用nextTick确保 DOM 更新后再执行检查
        if (loading.value || props.finished) {
          return
        }
        const scrollParentRect = useRect(scrollParent) //获取滚动父容器的矩形信息（位置、尺寸）。
        if (!scrollParentRect.height) {
          //如果滚动父容器高度为 0（不可见），直接返回。
          return
        }

        const { offset } = props
        const placeholderRect = useRect(placeholder) //获取占位元素的矩形信息。
        let isReachEdge = false
        if (props.direction === 'up') {
          isReachEdge = scrollParentRect.top - placeholderRect.top <= offset
          //up方向：向上滚动时，占位元素顶部与滚动容器顶部的差值≤offset
        } else {
          isReachEdge = placeholderRect.bottom - scrollParentRect.bottom <= offset
        } //down方向：向下滚动时，占位元素底部与滚动容器底部的差值≤offset
        if (isReachEdge) {
          loading.value = true
          emit('update:loading', true) //触发update:loading事件更新父组件的loading状态
          emit('load') //触发load事件通知父组件加载数据
        }
      })
    }

    const renderLoading = () => {
      //定义渲染加载状态的函数。
      if (loading.value && !props.finished) {
        //如果正在加载且未完成：
        return (
          <div class={bem('loading')}>
            {slots.loading ? (
              slots.loading() //优先使用loading插槽内容
            ) : (
              <VanLoading class={bem('loading-icon')}>{props.loadingText || '加载中'}</VanLoading>
              //否则使用 Vant 的VanLoading组件，显示loadingText或默认的 “加载中”
            )}
          </div>
        )
      }
    }

    const renderFinishedText = () => {
      //定义渲染加载完成文本的函数。
      if (props.finished) {
        const text = slots.finished ? slots.finished() : props.finishedText
        if (text) {
          return <div class={bem('finished-text')}>{text}</div>
        }
      }
    }

    onUpdated(() => {
      loading.value = props.loading
    }) //组件更新后，同步父组件的loading状态到本地loading。
    onMounted(() => {
      check()
    }) //组件挂载后，立即执行一次check（初始检查是否需要加载）。

    useEventListener('scroll', check, {
      //使用useEventListener监听滚动父容器的scroll事件：
      target: scrollParent,
      passive: true, //优化滚动性能（避免阻止默认行为）
    })
    return () => {
      //setup 函数返回渲染函数（TSX 语法）
      //setup函数返回一个渲染函数（TSX/JSX 语法），用于描述组件的 DOM 结构。
      const Content = slots.default?.() //获取父组件传递的默认插槽内容
      const Placholder = <div ref={placeholder} class={bem('placeholder')}></div>
      //定义占位元素Placholder
      return (
        <div ref={root} class={bem()}>
          {props.direction == 'down' ? Content : Placholder}
          {/* /* 如果是down方向，先渲染列表内容，再渲染占位元素；反之则相反。 */}
          {renderLoading()}
          {/* 渲染加载状态。 */}
          {renderFinishedText()}
          {/* 渲染加载完成文本。 */}
          {props.direction == 'up' ? Content : Placholder}
          {/* 再次根据props.direction渲染内容 若方向为'up'（上拉刷新 / 加载），渲染默认插槽内容Content；否则渲染占位元素Placholder。 */}
        </div>
      )
    }
  },
})
