<script setup lang="ts">
import type { IShop } from '@/types';
import { useToggle } from '@/use/useToggle';
import { computed } from 'vue'
import { useRouter } from 'vue-router';// 导入路由钩子
interface IProps {
  data: IShop
}
const props = defineProps<IProps>()
const router = useRouter()
const [isMoreShown, showMore] = useToggle(false)
const shopName = computed(() => `${props.data.shopName}(${props.data.branch})`)
const reduction = computed(() => {
  return props.data.activitys.find((v) => v.type === 2)?.infos || []
})

const gotoShop = (id: number | string) => {
  router.push({
    //router.push(option) 是 Vue Router 提供的「导航方法」，作用是「跳转到指定路由，并向浏览器历史栈添加一条新记录
    name: 'shop',//「命名路由跳转」
    //router 实例会遍历全局路由配置中的 routes 数组，找到 name 字段等于 'shop' 的路由规则，作为跳转目标。
    params: {
      id,
    },//携带路由参数（键为 id，值为传入的店铺 ID）
  })
}
</script>

<template>
  <div class="home-shop-item" @click="gotoShop(data.id)">
    <img v-lazy="data.postUrl" class="home-shop-item__poster">
    <div class="home-shop-item__info">
      <div class="info__top">
        <div class="info__name Op-ellipsis">{{ shopName }}</div>
        <VanIcon name="weapp-nav" color="rgb(207 207 207)" style="margin-left: 10px;"></VanIcon>
      </div>
      <div class="info__desc">
        <span class="score">{{ data.score }}</span>
        <span class="monthly-count">月售{{ data.monthlyCount }}</span>
        <span class="delivery-time">{{ data.deliveryTime }}</span>
        <span class="delivery-distance">{{ data.deliveryDistance }}</span>
      </div>
      <div class="info__desc">
        <span class="delivery-strating-price">起送{{ data.deliveryStratingPrice }}</span>
        <span class="delivery-strategy">{{ data.deliveryStrategy }}</span>
        <span v-for="v in data.deliveryTags" :key="v" class="delivery-tag op-thin-border">
          {{ v }}
        </span>
      </div>

      <div class="info__comment">{{ data.comments[0] }}</div>
      <div class="info__more" @click.stop="showMore">
        <div v-if="isMoreShown" class="label">活动</div>
        <div class="activities">
          <div v-if="!isMoreShown" class="activity op-thin-border">
            {{ reduction[0] }} | {{ reduction[1] }}
          </div>
          <template v-else>
            <div v-for="v in reduction" :key="v" class="activity op-thin-border">
              {{ v }}
            </div>
          </template>
          <!-- <template> 本身不会渲染成真实 DOM，只作为「逻辑容器」承载 v-else 和 v-for，避免多余的 DOM 节点 -->
        </div>
        <VanIcon :name="`arrow-${isMoreShown ? 'up' : 'down'}`" color="rgb(207,207,207)">
        </VanIcon>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.home-shop-item {
  background: white;
  border-radius: 10px;
  padding: 15px 15px 12px 10px;
  margin-bottom: 10px;
  font-size: 12px;
  text-align: left;
  display: flex;

  &__poster {
    width: 105px;
    height: 105px;
  }

  &__info {
    margin-left: 10px;
    width: 0;
    flex: 1;

    .info__top {
      display: flex;

      .info__name {
        font-weight: bold;
        font-size: 16px;
        line-height: 16px;
        margin-bottom: 4px;
      }
    }

    .info__desc {
      display: flex;
      align-items: baseline;
      margin-bottom: 4px;
      color: gray;

      .score {
        color: rgb(252, 95, 4);
        font-weight: bold;
        margin-right: 7px;
      }

      .monthly-count {
        flex: 1;
      }

      .delivery-time {
        margin-right: 7px;
      }

      .delivery-distance {
        display: inline-block;
        vertical-align: baseline;
      }

      .delivery-strating-price {
        margin-right: 5px;
      }

      .delivery-strategy {
        flex: 1;
        margin-right: 6px;
      }

      .delivery-tag {
        color: var(--op-primary-color);
        padding: 1px 2px;

        &:before {
          border: 1px solid var(--op-primary-color);
        }
      }
    }

    .info__comment {
      border-radius: 2px;
      color: rgb(252, 95, 4);
      background: rgb(253, 239, 229);
      width: fit-content;
      padding: 1px 5px;
      margin-bottom: 5px;
      font-size: 10px;
    }

    .info__more {
      display: flex;

      .label {
        width: 35px;
        color: gray;
      }

      .activities {
        flex: 1;
      }

      .van-icon {
        margin-top: 3px;
      }

      .activity {
        display: inline-block;
        color: rgb(247, 68, 68);
        padding: 0 4px;
        margin-right: 5px;
        margin-bottom: 2px;
        font-size: 10px;

        &:before {
          border: 1px solid rgb(247, 68, 68);
        }
      }
    }
  }
}
</style>



