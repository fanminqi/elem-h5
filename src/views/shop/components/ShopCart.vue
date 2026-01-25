<script setup>
import { useCartStore } from '@/stores/cart'
import { ref, computed } from 'vue'
import CartLogo from '@/assets/imgs/shop_page/shop-cart/shop-cart.png'
import EmptyCartLogo from '@/assets/imgs/shop_page/shop-cart/shop-cart-o.png'
import { useToggle } from '@/use/useToggle'
import GoodsItem from './GoodsItem.vue'
import { showConfirmDialog } from 'vant'
import { useTransition } from '@/use/useTransition'
import { useEventBus } from '@/use/useEventBus'

const store = useCartStore()
const packageFee = ref(5)
const cartLogo = computed(() => (store.total ? CartLogo : EmptyCartLogo))
const [isCartListShown, toggleCartListShown] = useToggle(false)
const eventBus = useEventBus()
const { items, start, beforeEnter, enter, afterEnter } = useTransition()
//// 监听购物车添加事件
eventBus.on('cart-add', (el) => {
  start(el)// // 启动动画
  //start(el) 接收加号按钮的 DOM 元素
})
const showCartListPopup = () => {
  if (!store.total) {
    return
  }
  toggleCartListShown()
}

const removeAll = () => {
  showConfirmDialog({
    title: '确定清空购物车？'
  }).then(() => {
    store.setCartItems([])
    toggleCartListShown()
  }).catch(() => {

  })
}
</script>

<template>

  <div class="shop-cart">
    <VanPopup v-model:show="isCartListShown" round position="bottom">
      <div class="shop-cart__popup">
        <div class="shop-cart__tips">
          <div><span>满49减3</span>，还差<span>24.2</span>元去凑单></div>
          <div class="tips__detail">已包含：<span>配送费减5</span>、<span>特价优惠20元</span></div>
        </div>
        <div class="popup_all">
          <VanCheckbox checked-color="rgb(31, 175, 243)" :model-value="store.isAllChecked"
            @update:model-value="(isAllChecked) => store.toggleAllChecked(isAllChecked)">
            <span class="all-label">全选</span>
          </VanCheckbox>
          <div class="all-total">（已选{{ store.total }}件）</div>
          <span class="all-remove" @click="removeAll">
            <VanIcon name="delete-o" /> 清空
          </span>
        </div>
        <div class="popup_goods">
          <VanCheckboxGroup checked-color="rgb(31, 175, 243)" :model-value="store.state.checkedIds"
            @update:model-value="(ids) => store.setCheckedIds(ids)">
            <div v-for="v in store.state.items" :key="v.id" class="goods-item">
              <VanCheckbox :name="v.id" />
              <GoodsItem class="flex" :data="v" />
            </div>
          </VanCheckboxGroup>
        </div>
        <div class="popup_fee">
          <span>包装费</span>
          <span class="label">
            另需<span class="fee">¥{{ packageFee }}</span>
          </span>
        </div>
      </div>
    </VanPopup>


    <div class="shop-cart__tips">配送费<span>满0.01减7</span>、全店<span>满49减3</span></div>
    <div class="shop-cart__content" @click="showCartListPopup">
      <div class="content-left">
        <div class="cart-logo">
          <img :src="cartLogo" />
          <div v-if="store.total" class="total">{{ store.total }}</div>
        </div>
        <div class="cart-info">
          <div class="cart-info__price">
            <template v-if="store.total">
              <span class="cart-info__price-now">
                ¥<span>{{ store.totalPrice }}</span>
              </span>
              <span class="cart-info__price-old">
                ¥{{ store.totalOldPrice }}
              </span>
            </template>
            <span v-if="!store.total" class="cart-info__price--empty">未选购商品</span>
          </div>
          <div class="cart-info__desc">另需配送费 {{ packageFee }} 元</div>
        </div>
      </div>
      <div class="content-right">
        <div v-if="store.total" class="order-btn">
          <div class="label">领券结算</div>
          <div class="estimated">预计券后¥{{ store.totalPrice }}</div>
        </div>
        <div v-else class="order-btn order-btn--empty">¥20起送</div>
      </div>
    </div>
    <div class="shop-cart__ball-container">
      <div v-for="(v, i) in items" :key="i">
        <Transition @beforeEnter="beforeEnter" @enter="enter" @afterEnter="afterEnter">
          <div v-show="v.isShown" class="ball">
            <div class="inner"></div>
          </div>
        </Transition>
      </div>
    </div>
  </div>

</template>

<style lang="scss" scoped>
.shop-cart {
  position: fixed !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  background: #fff;
  z-index: 999 !important;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  transform: none !important;
  will-change: auto !important;

  &__tips {
    padding: 6px 15px;
    font-size: 11px;
    color: #666;
    background: #f5f5f5;
    border-top: 1px solid #eee;
    line-height: 1.4;

    span {
      color: #ff6b00;
    }
  }

  &__content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 15px;
    min-height: 50px;

    .content-left {
      display: flex;
      align-items: center;
      flex: 1;
      min-width: 0;

      .cart-logo {
        position: relative;
        width: 40px;
        height: 40px;
        margin-right: 10px;
        flex-shrink: 0;

        img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .total {
          position: absolute;
          top: -3px;
          right: -3px;
          background: #ff4444;
          color: #fff;
          font-size: 11px;
          font-weight: bold;
          min-width: 16px;
          height: 16px;
          line-height: 16px;
          text-align: center;
          border-radius: 8px;
          padding: 0 3px;
          box-sizing: border-box;
        }
      }

      .cart-info {
        flex: 1;
        min-width: 0;

        &__price {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          margin-bottom: 3px;
          line-height: 1.2;

          &-now {
            color: black;
            font-size: 16px;
            font-weight: bold;
            margin-right: 6px;

            span {
              font-size: 18px;
            }
          }

          &-old {
            color: #999;
            font-size: 11px;
            text-decoration: line-through;
            margin-right: 6px;
          }

          &--empty {
            color: #999;
            font-size: 13px;
          }
        }

        &__desc {
          font-size: 11px;
          color: #999;
          line-height: 1.2;
        }
      }
    }

    .content-right {
      flex-shrink: 0;
      margin-left: 10px;

      .order-btn {
        background: #1989fa;
        color: #fff;
        padding: 10px 18px;
        border-radius: 20px;
        text-align: center;
        min-width: 90px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .label {
          font-size: 11px;
          font-weight: bold;
          margin-bottom: 2px;
          line-height: 1.2;
          white-space: nowrap;
        }

        .estimated {
          font-size: 10px;
          opacity: 0.95;
          line-height: 1.2;
          white-space: nowrap;
        }

        &--empty {
          background: #ccc;
          color: #fff;
          padding: 10px 18px;
          border-radius: 20px;
          text-align: center;
          font-size: 13px;
        }
      }
    }
  }

  // VanPopup 内容样式
  :deep(.shop-cart__popup) {
    padding: 0;
    max-height: 60vh;
    overflow-y: auto;
    background: #fff;

    .shop-cart__tips {
      background: #fff7e6;
      padding: 10px 15px;
      margin-bottom: 0;

      >div:first-child {
        font-size: 12px;
        color: #333;
        margin-bottom: 5px;
        line-height: 1.5;

        span {
          color: #ff6b00;
          font-weight: bold;
        }
      }

      .tips__detail {
        font-size: 11px;
        color: #666;
        line-height: 1.5;

        span {
          color: #ff6b00;
        }
      }
    }

    .popup_all {
      display: flex;
      align-items: center;
      padding: 12px 15px;
      border-bottom: 1px solid #eee;
      background: #fff;

      .all-label {
        font-size: 14px;
        margin-left: 5px;
        color: #333;
      }

      .all-total {
        font-size: 12px;
        color: #999;
        margin-left: 8px;
      }

      .all-remove {
        margin-left: auto;
        font-size: 13px;
        color: #666;
        display: flex;
        align-items: center;
        gap: 3px;
        cursor: pointer;

        &:active {
          opacity: 0.7;
        }
      }
    }

    .popup_goods {
      max-height: 300px;
      overflow-y: auto;
      background: #fff;

      .goods-item {
        display: flex;
        align-items: center;
        padding: 12px 15px;
        border-bottom: 1px solid #f5f5f5;
        background: #fff;

        &:last-child {
          border-bottom: none;
        }

        .flex {
          flex: 1;
          margin-left: 10px;
        }
      }
    }

    .popup_fee {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 15px;
      font-size: 13px;
      color: #333;
      background: #fff;
      border-top: 1px solid #f5f5f5;

      >span:first-child {
        color: #333;
      }

      .label {
        color: #999;

        .fee {
          color: #ff6b00;
          font-weight: bold;
        }
      }
    }
  }

  &__ball-container {
    .ball {
      position: fixed;
      bottom: 10px;
      left: 25px;
      /* 购物车图标位置 */
      transition: all 0.4s cubic-bezier(0.49, -0.29, 0.75, 0.41);
      /* 动画过渡曲线 */

      //核心意义：为小球提供 “最终落点” 的基础定位（动画的终点），同时通过 fixed 脱离文档流，避免影响页面布局。

      .inner {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        /* 圆形 */
        background: var(--op-primary-color);
        /* 主题色 */
        transition: all 0.4s linear;
        /* 线性过渡 */
      }
    }
  }
}
</style>