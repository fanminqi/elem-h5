<script setup lang="ts">
import TheTop from './components/TheTop.vue'
import { ref } from 'vue'
import { useToggle } from '@/use/useToggle'
import SearchView from '@/views/search/SearchView.vue'
import ScrollBar from './components/ScrollBar.vue'
import CountDown from './components/CountDown.vue'
import { useAsync } from '@/use/useAsync'
import { fetchHomePageData } from '@/api/home'
import type { ICountdown, IHomeInfo } from '@/types'
import OpLoadingView from '@/components/OpLoadingView.vue'
import TheTransformer from './components/TheTransformer.vue'
import OpSwipe from '@/components/swipe/OpSwipe'
import OpSwipeItem from '@/components/swipe/OpSwipeItem'
import { PRIMARY_COLOR, TARSPARENT } from '@/config'
import { HOME_TABS } from './config'

const recomments = [
  {
    value: 1,
    label: '牛腩'
  },
  {
    value: 2,
    label: '色拉'
  },
  {
    value: 3,
    label: '西瓜'
  }
]
const [isSearchViewShown, toggleSearchView] = useToggle(false)

const { data, pending } = useAsync(fetchHomePageData, {
  banner: [],
  searchRecomments: [],
  transformer: [],
  scrollBarInfoList: [],
  countdown: {} as ICountdown,
  activities: [],
} as IHomeInfo, true)

// useAsync 傳回的 data 是一個 Vue ref，當請求成功後把 home_page 的資料放進去。
// HomeView 的模板裡 <TheTransformer :data="data.transformer" /> 就是把這個資料的 transformer 陣列當成 props 傳給子元件
const tabBackgruodColor = ref(TARSPARENT)
const onTabScroll = ({ isFixed }: { isFixed: boolean }) => {
  tabBackgruodColor.value = isFixed ? 'white' : TARSPARENT
}
</script>
<template>
  <div class="home-page">
    <Transition name="fade">
      <!-- vue内置组件用来实现动画效果  -->
      <SearchView v-if="isSearchViewShown" @cancel="toggleSearchView"></SearchView>
    </Transition>
    <div v-show="!isSearchViewShown">
      <!-- 搜索页不展示的时候才展示下面这些组件 否则搜索页也会展示 -->
      <TheTop :recomments="recomments" @searchClick="toggleSearchView"></TheTop>
      <OpLoadingView :loading="pending" type="skeleton">

        <div class="home-page__banner">
          <img v-for="v in data.banner" :key="v.imgUrl" :src="v.imgUrl" />
        </div>
        <TheTransformer :data="data.transformer" />
        <ScrollBar :data="data.scrollBarInfoList"></ScrollBar>
        <div class="home-page__activity">
          <CountDown :data="data.countdown"></CountDown>

          <OpSwipe class="home-page__activity__swipe" :autoplay="3000" :loop="true">
            <OpSwipeItem v-for="v in data.activities" :key="v">
              <img :src="v">
            </OpSwipeItem>
          </OpSwipe>
        </div>
        <VanTabs sticky offset-top="54px" :color="PRIMARY_COLOR" :background="tabBackgruodColor" @scroll="onTabScroll">
          <VanTab v-for="v in HOME_TABS" :key="v.value" :title="v.title">
            <component :is="v.component"></component>
          </VanTab>
        </VanTabs>
      </OpLoadingView>
    </div>

  </div>
</template>

<style lang="scss" scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.home-page {
  background: var(--op-gray-bg-color);
  padding-bottom: 70px;

  &__banner {
    img {
      width: 100%;
      padding-top: 10px;
      background: white;
    }
  }

  &__activity {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 10px;

    &__swipe {
      border-radius: 8px;
      width: 180px;
      height: 170px;

      img {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
