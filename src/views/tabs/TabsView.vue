<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router'
import { ref, watch } from 'vue'
const route = useRoute()//用来记录当前路由状态
const router = useRouter()//获取当前路由实例
//记录当前选择的tab
const active = ref(route.name as string)
watch(active, (nv) => {
  router.push({
    name: nv
  })
})
</script>
<template>
  <!-- <div class="center">{{ active }}</div> -->
  <RouterView></RouterView>
  <VanTabbar v-model="active">
    <VanTabbarItem name="home" icon="home-o">首页</VanTabbarItem>
    <VanTabbarItem name="order" icon="bars">订单</VanTabbarItem>
    <VanTabbarItem name="me" icon="contact">我的</VanTabbarItem>
  </VanTabbar>
</template>
<style>
.center {
  text-align: center;
}
</style>