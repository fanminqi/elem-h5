<script setup lang="ts">
import type { IDiscount, IShopDetail } from '@/types';
import { computed, toRefs } from 'vue';
import { useToggle } from '@/use/useToggle';
import type { IDiscountContent } from '@/types';


//优惠类型
enum DiscountEnum {
  Reduction = 1,
  Dilivery = 2,
  Special = 3,
  Optional = 4
}

interface IProps {
  data: IShopDetail
}
const props = defineProps<IProps>()
const [isPopupShown, showPopup] = useToggle(false)
const { data } = toRefs(props)
const topThreeServices = computed(() => data.value.services.slice(0, 3))
const reduction = computed(() => {
  const reduction = data.value.discounts.find((v) => v.type === DiscountEnum.Reduction)
  //type=1的是有优惠
  return reduction ? reduction.content : []
})
const reductionLabel = computed(() => {
  return reduction.value.map(v => `满${v.if}减${v.count}`)
})
const formetter = (v: IDiscount) => {
  if (v.type === DiscountEnum.Reduction) {
    return '全店' + v.content.map((cv: IDiscountContent) => `满${cv.if}减${cv.count}`).join(',')
  }
  if (v.type === DiscountEnum.Dilivery) {
    return v.content
      .map((cv: IDiscountContent) => `满${cv.if}减${cv.count}${cv.limit}`)
      .join('，')
  }
  if (v.type === DiscountEnum.Special) {
    return v.content.map((cv: IDiscountContent) => `特价 ${cv.count}元起`).join('，')
  }
  if (v.type === DiscountEnum.Optional) {
    return v.content.map((cv: IDiscountContent) => cv.label).join('，')
  }
  return ''
}
const discountList = computed(() => {
  return props.data.discounts.map((v) => {
    return {
      type: v.type,
      label: v.label,
      text: formetter(v),
    }
  })
})
</script>

<template>
  <div class="shop-header">
    <div class="shop-header_info">
      <div class="info_left">
        <div class="shop-name op-ellipsis">
          {{ data.shopName }}<span v-if="data.branch">({{ data.branch }})</span>
        </div>
        <div class="delivery">
          <div v-if="data.deliveryTags" class="delivery-tag op-thin-border">
            {{ data.deliveryTags[0] }}
          </div>
          <div class="delivery-time">{{ data.deliveryTime }}</div>
          <div class="monthly-count">月售{{ data.monthlyCount }}</div>
        </div>
      </div>
      <div class="info_right">
        <img :src="data.postUrl">
      </div>
    </div>
    <div class="shop-header_service">
      <div v-for="v in topThreeServices" :key="v.label" class="service">
        <VanIcon name="passed"></VanIcon>
        {{ v.label }}
      </div>
    </div>
    <div class="shop-header_announcement op-ellipsis">
      公告：{{ data.announcement }}
    </div>
    <div class="shop-header_redbags">
      <div v-for="v in data.redbags" :key="v.type" class="redbag">
        <span class="redbag-left">
          ¥<span class="count">{{ v.count }}</span>
          <span>{{ v.if }}</span>
        </span>
        <span class="redbag-right">领</span>
      </div>
    </div>
    <div class="shop-header_discounts" @click="showPopup">
      <div class="flex">
        <div v-for="v in reductionLabel" :key="v" class="activity op-thin-border">
          {{ v }}
        </div>
      </div>
      <VanIcon name="arrow-down" color="rbg(207,207,207)"></VanIcon>
    </div>
  </div>

  <VanActionSheet class="shop-header__action-sheet" v-model:show="isPopupShown" title="红包优惠">
    <div class="content">
      <h4>红包</h4>
      <div v-for="v in reduction" :key="`${v.if}_${v.count}`" class="red-bag">
        <div class="l op-center">
          <div class="count">
            <span class="symbol">¥</span><span class="num">{{ v.count }}</span>
          </div>
        </div>
        <div class="m flex">
          <div class="type">店铺专享红包</div>
          <div class="detail">满¥{{ v.if }}可用2022.01.12到期</div>
        </div>
        <div class="r op-center">
          <div class="receive op-center">领取</div>
        </div>
      </div>
    </div>
    <h4>商家会员专享</h4>
    <div class="membership">
      <div class="l op-center flex-col">
        <div class="count">
          <span class="symbol">¥</span>
          <span class="num">5</span>
          <div class="detail">满0.01元可用</div>
        </div>
      </div>
      <div class="m flex">
        <div class="type">配送费满减</div>
        <div class="detail">全场可用，获得后30天内有效</div>
      </div>
      <div class="r op-center">
        <div class="open op-center">立即开通</div>
      </div>
    </div>
    <h4>优惠</h4>
    <div class="discount">
      <div v-for="v in discountList" :key="v.type" class="display-flex">
        <div>{{ v.label }}</div>
        <div>{{ v.text }}</div>
      </div>
    </div>
  </VanActionSheet>
</template>

<style lang="scss">
.shop-header {
  background: white;
  border-radius: 10px;
  font-size: 12px;
  padding: 10px;
  margin: var(--op-page-padding);
  box-shadow: 0px 0px 20px 0px rgba(0, 0, 0, 0.2);

  &_info {
    display: flex;
    margin-bottom: 5px;

    .info_left {
      flex: 1;

      .shop-name {
        width: 90%;
        font-size: 19px;
        font-weight: bold;
        margin: 6px 0 8px 0;
      }

      .delivery {
        display: flex;

        .delivery-tag {
          color: var(--op-primary-color);
          padding: 1px 5px;

          &:before {
            border: 1px solid var(--op-primary-color);
          }
        }

        .delivery-time {
          margin-left: 10px;
        }

        .monthly-count {
          margin-left: 10px;
        }
      }
    }

    .info_right {
      margin-left: 12px;
      flex-shrink: 0;

      img {
        width: 50px;
        height: 50px;
        border-radius: 4px;
        object-fit: cover;
        display: block;
      }
    }
  }

  &_service {
    display: flex;
    margin-bottom: 5px;

    .service {
      margin-right: 5px;
    }
  }

  &_announcement {
    color: gray;
  }

  &_redbags {
    display: flex;
    margin-top: 10px;
    margin-bottom: 5px;

    .redbag {
      color: white;
      margin-right: 5px;
      display: flex;

      .redbag-left {
        display: flex;
        align-items: center;
        padding: 2px 4px;
        border-radius: 4px 2px 2px 4px;
        border-right: 2px dashed rgb(252, 91, 68);
        background: linear-gradient(to right, rgb(252, 120, 85), rgb(252, 120, 85));

        .count {
          font-size: 18px;
          margin-right: 4px;
        }
      }

      .redbag-right {
        display: flex;
        align-items: center;
        padding: 2px 10px 2px 4px;
        background: rgb(252, 91, 68);
        border-radius: 2px 4px 4px 2px;
      }
    }
  }

  &_discounts {
    display: flex;
    margin-top: 10px;

    .flex {
      flex: 1;
    }

    .activity {
      display: inline-block;
      color: rgb(247, 68, 68);
      padding: 0 4px;
      margin-right: 5px;
      margin-bottom: 2px;

      &:before {
        border: 1px solid rgb(247, 68, 68);
      }
    }
  }
}

.shop-header__action-sheet {
  background: rgb(244, 244, 244) !important;

  /* 彈窗內標題：包含「红包」「商家会员专享」「优惠」 */
  h4 {
    font-size: 15px;
    margin: 10px 10px;
  }

  .content {
    margin: 20px 10px 10px;
  }

  /* 紅包卡片 + 會員卡共同樣式 */
  .red-bag,
  .membership {
    display: flex;
    margin: 0 10px 10px;
    padding: 25px 0;
    border-radius: 10px;
  }

  /* 紅包卡片左側金額 */
  .red-bag {
    .l {
      width: 90px;
      text-align: center;
    }

    .count {
      color: rgb(252, 76, 60);
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .symbol {
      font-weight: bold;
    }

    .num {
      font-size: 30px;
      line-height: 0.7;
      font-weight: bold;
      margin-bottom: 3px;
    }
  }

  /* 會員卡整體卡片樣式 + 左側金額區 */
  .membership {
    background: linear-gradient(to right, #fff7e6, #ffefe0);
    border: 1px solid #f3d7aa;

    .l {
      width: 90px;
      text-align: center;
    }

    .count {
      color: #8a4b00;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .symbol {
      font-weight: bold;
      font-size: 14px;
      margin-bottom: 2px;
    }

    .num {
      font-size: 30px;
      line-height: 0.7;
      font-weight: bold;
      margin-bottom: 3px;
    }
  }

  /* 中間文案區 */
  .m {
    flex: 1;
    padding: 0 10px;
  }

  .type {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 5px;
  }

  .detail {
    font-size: 12px;
    color: var(--van-gray-7);
  }

  /* 右側按鈕區 */
  .r {
    width: 90px;
  }

  .receive {
    font-size: 13px;
    width: 75px;
    height: 30px;
    background: linear-gradient(to right, rgb(253, 113, 78), rgb(253, 113, 78));
    color: #fff;
    border-radius: 15px;
  }

  .open {
    font-size: 13px;
    width: 75px;
    height: 30px;
    background: linear-gradient(to right, rgb(241, 216, 191), rgb(241, 216, 191));
    color: rgb(86, 42, 31);
    border-radius: 15px;
  }

  .op-center {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  /* 優惠文案區塊 */
  .discount {
    margin: 0 10px 10px;
    padding: 12px 12px 14px;
    background: #f5f5f5;
    border-radius: 10px;
    font-size: 12px;
    color: #333;
    line-height: 1.6;

    .display-flex {
      display: flex;
      margin-bottom: 4px;

      &:last-child {
        margin-bottom: 0;
      }

      > div:first-child {
        width: 36px;          /* 左側「滿減/配送/特價/任選」等標籤 */
        font-weight: bold;
      }

      > div:last-child {
        flex: 1;
      }
    }
  }
}
</style>