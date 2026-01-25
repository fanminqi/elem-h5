<script setup lang="ts">
import type { ITransformer } from '@/types'

interface IProps {
  data: ITransformer[]
}//约束这个组件从父组件接收到的 props 数据结构。
defineProps<IProps>()
</script>

<template>
  <div class="home-transformer">
    <div v-for="v in data" :key="v.label" class="home-transformer__item">
      <img :src="v.imgUrl" />
      <div>{{ v.label }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-transformer {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 0 10px 10px;
  background-color: #f5f5f5;

  //橫向分成五列，四周留 10px 內距。
  &__item {
    font-size: 13px;
    line-height: 15px;
    text-align: center;

    //控制文字樣式、置中；內部 img 固定寬度 48px，確保圖示一致。
    img {
      width: 48px;
    }
  }
}
</style>
