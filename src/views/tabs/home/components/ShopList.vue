<script setup lang="ts">
import { ref } from 'vue'
import type { IShop } from '@/types'
import { fetchShoplist } from '@/api/shop'//该函数用于从后端接口获取店铺列表数据。
import OpList from '@/components/list/OpList'//用于实现列表的加载、分页等功能
import ShopItem from './ShopItem.vue'

let page = 1//定义分页页码变量page，初始值为 1，用于记录当前请求的页码。
const shopList = ref([] as IShop[])//使用ref创建响应式数组shopList，类型约束为IShop[]
//用于存储从接口获取的店铺列表数据。
const loading = ref(false)//用于控制加载状态（如显示加载动画），避免重复请求。
const finished = ref(false)//用于标记是否已加载完所有数据（无更多数据可加载）。

const onLoad = async () => {//定义异步函数onLoad，作为列表加载的核心逻辑（如触发上拉加载时执行）。
  const { data, total } = await fetchShoplist({
    _page: page++,//传入分页参数
    _limit: 5,//每页条数
  })//使用await等待接口返回数据 并通过解构赋值获取返回结果中的data（当前页的店铺列表数据）和total（数据总条数）。
  shopList.value.push(...data)
  //将接口返回的当前页数据data通过扩展运算符（...）追加到响应式数组shopList中（实现数据累加，用于分页加载）。
  loading.value = false//关闭加载状态
  if (shopList.value.length >= total) {
    finished.value = true
  }//标记数据已加载完毕（无更多数据）。
}
</script>
<template>
  <div class="home-shop-list">
    <OpList v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
      <!-- v-model:loading="loading"：双向绑定加载状态（子组件可修改loading值）； -->
      <!-- 传递finished状态给子组件，用于控制是否显示 "无更多数据"； -->
      <!-- 监听子组件的load事件（如上拉触底），触发onLoad函数加载数据。 -->
      <ShopItem v-for="v in shopList" :key="v.id" :data="v"></ShopItem>
      <!-- 传给子组件的插槽内容 -->
    </OpList>
  </div>
</template>

<style lang="scss" scoped>
.home-shop-list {
  padding: 8px 10px;
}
</style>



