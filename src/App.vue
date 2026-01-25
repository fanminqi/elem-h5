<script setup lang="ts">
// import TabsView from './views/tabs/TabsVue.vue'
import { RouterView } from 'vue-router'
import { fetchTest } from '@/api/test'
fetchTest()
</script>

<template>
  <RouterView></RouterView>
  <!-- <TabsView></TabsView> -->
</template>

<style>
@import 'normalize.css';

/* CSS 重置库 作用是统一不同浏览器的默认样式 */
#app {
  /* 字体抗锯齿 让字体看起来更清晰 */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  font-size: 14px
}
</style>
