<script setup lang="ts">
import { useAsync } from '@/use/useAsync';
import OpLoadingView from '@/components/OpLoadingView.vue';
import { fetchGoodsListData } from '@/api/goods'
import { useRoute } from 'vue-router';
import { useCartStore } from '@/stores/cart';
import type { IMenu } from '@/types';
import { ref, watch } from 'vue';
import GoodsItem from './GoodsItem.vue';
import type { IGood } from '@/types';
import OpScrollView from '@/components/OpScrollView.vue';

const route = useRoute()
const { id } = route.params
const { data, pending } = useAsync(() => fetchGoodsListData(id as string).then((v) => v.data),
  [] as IMenu[])

//购物车初始化
const { setCartItems } = useCartStore()
watch(data, (nv) => {
  const cartGoods = nv.reduce((p: IGood[], v: IMenu) => [...p, ...v.goods], []).filter(v => v.cartCount !== 0)
  setCartItems(cartGoods)
  goodListRefs.value = new Array(nv.length).fill(null)
})


const categoryActive = ref(0)
const cateActiveRef = ref<HTMLElement>()
const goodListRefs = ref<(HTMLElement | null)[]>([])
const listScrollTo = ref({
  x: 0,
  y: 0
})

// 设置 ref 的函数，用于 v-for 中
const setGoodListRef = (el: HTMLElement | null, index: number) => {
  if (el) {
    goodListRefs.value[index] = el
  }
}

let isCateChange = false
const handleCateChange = (v: number) => {
  isCateChange = true
  const el = goodListRefs.value[v]
  if (el) {
    listScrollTo.value = {
      y: -el.offsetTop,
      x: 0
    }
  }
}

const adjustActiveCateTop = (y: number) => {
  if (!cateActiveRef.value || !goodListRefs.value.length) return

  const activedCateRefsHeight = 38
  // 越界时，将当前目录栏隐藏
  if (y >= 0) {
    cateActiveRef.value.style.top = `-${activedCateRefsHeight}px`
    return
  }
  // 计算当前位置是否在调整区域，即每个目录标题上方 38px 的区域
  const posY = Math.abs(y)
  for (let i = goodListRefs.value.length - 1; i >= 0; i--) {
    const el = goodListRefs.value[i]
    if (el && el.offsetTop - activedCateRefsHeight <= posY && posY <= el.offsetTop) {
      const top = posY - el.offsetTop
      cateActiveRef.value.style.top = `${top}px`
      return
    }
  }
  cateActiveRef.value.style.top = '-1px'
}

const findActiveCate = (y: number) => {
  if (!goodListRefs.value.length) return 0

  for (let i = goodListRefs.value.length - 1; i >= 0; i--) {
    const el = goodListRefs.value[i]
    if (el && el.offsetTop <= Math.abs(y))
      return i
  }
  return 0
}
const handleGoodListScroll = (pos: { x: number, y: number }) => {
  if (isCateChange) {
    isCateChange = false
    return
  }
  adjustActiveCateTop(pos.y)

  categoryActive.value = findActiveCate(pos.y)
}

</script>
<template>
  <OpLoadingView :loading="pending" type="skeleton">
    <div class="shop-goods-list">
      <VanSidebar v-model="categoryActive" class="sidebar" @change="handleCateChange">
        <OpScrollView :data="data">
          <VanSidebarItem ref="cateRRefs" v-for="v in data" :key="v.label" :title="v.label"></VanSidebarItem>
        </OpScrollView>
      </VanSidebar>
      <div class="list">
        <div ref="cateActiveRef" class="category-name category__fixed">
          {{ data[categoryActive]?.label || '' }}
        </div>
        <OpScrollView :data="data" :scroll-to="listScrollTo" @scroll="handleGoodListScroll"
          @scroll-end="handleGoodListScroll">
          <template v-for="(v, index) in data" :key="v.label">
            <div class="category-name" :ref="(el) => setGoodListRef(el as HTMLElement | null, index)"></div>
            <GoodsItem v-for="cv in v.goods" :key="cv.id" :data="cv"></GoodsItem>
          </template>
        </OpScrollView>
      </div>
    </div>
  </OpLoadingView>

</template>
<style lang="scss" scoped>
.shop-goods-list {
  --van-sidebar-selected-border-color: none;
  --van-sidebar-padding: 14px var(--van-padding-sm);
  --van-sidebar-font-size: 13px;
  display: flex;
  height: 480px;

  .list {
    margin: 0 10px;
    flex: 1;
    position: relative;

    .sidebar {
      overflow-y: hidden;
      padding-bottom: 50px;
    }

    .category-name {
      font-size: 15px;
      font-weight: bold;
      padding: 10px 0;
      line-height: 1.2;
      background: white;
      z-index: 1;
      width: 100%;

      &__fixed {
        position: absolute;
        top: -1px;
        left: 0;
      }
    }
  }
}
</style>
