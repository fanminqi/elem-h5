<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useInterval } from '@/use/useInterval'//引入自定义组合式函数 useInterval，用来按照固定间隔执行任务，实现自动滚动。
// import { useTimeout } from '@/use/useTimeout'
import type { IScrollBarInfo } from '@/types'
interface IProps {
  intervalTime?: number
  transitionTime?: number
  height?: number
  data: IScrollBarInfo[]
}//声明组件可接收的 props：滚动间隔、过渡时长、容器高度（可选项）与实际的数据列表（必选项）。
const props = withDefaults(defineProps<IProps>(), {
  intervalTime: 3000,
  transitionTime: 1000,
  height: 40,
})//defineProps 声明 props withDefaults 设置默认值 方便父组件不填时也能运行。

const heightPx = `${props.height}px`//把高度数值转成带单位的字符串，稍后直接绑定给样式。
const containerRef = ref()//建立一个 ref，用来在模板中抓取滚动内容的 DOM 元素。
onMounted(() => {//组件挂载后执行以下逻辑
  const container = containerRef.value//获取到div的dom结构
  const count = container.children.length//统计滚动项数量
  const firstSwipeItem = container.children[0]
  container.style.height = `${count * props.height}px`//把容器总高度设为 “项数 × 单项高度”，确保所有内容堆叠在一起。 
  let index = 0//滚动到第几个元素
  useInterval(() => {//，根据间隔时间循环执行内部回调。
    index++//每次触发时索引加一，准备滚动下一项。
    //如果超过item个数就需要将第一个元素接到后面
    if (index >= count) {
      firstSwipeItem.style.transform = `translateY(${index * props.height}px)`//暂时把第一个元素平移到队尾，让视觉上形成无缝循环
      //第一个元素滚动动画之后 将整个container位置重置
      //注意::::::把第一个元素放到最后面之后先执行下面的滚动操作再执行上面的timeout重置
      const timeout = setTimeout(() => {
        //重置逻辑
        firstSwipeItem.style.transform = ''
        container.style.transform = ''
        container.style.transition = ''
        //恢复第一个元素及容器的 transform/transition，回到初始位置。
        clearTimeout(timeout)//清除计时器，
      }, props.transitionTime)//等待的时间就是过渡时长。
    }
    container.style.transform = `translateY(-${index * props.height}px)`//正常滚动时，让容器整体向上移动，对应当前索引。
    container.style.transition = `all linear ${props.transitionTime}ms`//设置线性动画，使滚动平滑
    index = index % count//索引取模，保持在 0～count-1 之间，为下一次滚动准备。
  }, props.intervalTime)
})
</script>


<template>
  <div class="home-scroll-bar">
    <div class="home-scroll-bar__swipe">
      <div ref="containerRef">
        <div class="swipe-item" v-for="v in props.data" :key="v.type">
          <div class="scroll-bar__info" :class="`scroll-bar__info__${v.type}`">
            <span class="info-badge">{{ v.badge }}</span>
            <span class="info-detail" v-html="v.detail"></span>
            <span class="info-btn op-thin-border">{{ v.btn }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<style lang="scss">
.home-scroll-bar {
  //对根元素设定自定义 CSS 变量，方便不同主题颜色切换。
  --bean-color: rgb(252, 164, 40);
  --hongbao-color: rgb(252, 68, 25);

  &__swipe {
    background: white;
    border-radius: 8px;
    margin: 5px 10px;
    font-size: 13px;
    position: relative;
    overflow: hidden; //溢出隐藏
    height: v-bind(heightPx); //固定高度用 v-bind(heightPx) 动态注入，确保 Vue 响应式。

    .swipe-item {
      height: v-bind(heightPx); //.swipe-item 高度同样跟随 heightPx，保证每条信息尺寸一致。
    }
  }

  .scroll-bar__info {
    //用 flex 布局横向排列徽章、内容、按钮；设置整体内边距和字体。
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 0 10px;
    height: 100%;

    .info-badge {
      border-radius: 5px;
      padding: 2px 6px;
      color: white;
      margin-right: 6px;
      font-size: 12px;
    }

    .info-detail {
      //使用 flex: 1 撑满中间空间
      flex: 1;
    }

    .info-btn {
      padding: 3px 14px;
      font-size: 12px;

      &.op-thin-border:before {
        border-radius: 50px;
      }
    }

    .info-num {
      font-weight: bold;
      margin: 0 2px;
    }

    //让数字更醒目。

    //根据 bean、hongbao 等类型，通过后缀类调整徽章、按钮、数字的主题色。
    &__bean {
      .info-badge {
        background: var(--bean-color);
      }

      .info-btn {
        color: var(--bean-color);

        &:before {
          border-color: var(--bean-color);
        }
      }

      .info-num {
        color: var(--bean-color);
      }
    }

    &__hongbao {
      .info-badge {
        background: var(--hongbao-color);
      }

      .info-btn {
        color: var(--hongbao-color);

        &:before {
          border-color: var(--hongbao-color);
        }
      }

      .info-num {
        color: var(--hongbao-color);
      }
    }
  }
}
</style>