//搜索框组件
<script setup lang="ts">
interface IProps {//IProps 接口（可选属性）
  showAction?: boolean
  background?: string
  placeholder?: string
  shape?: string
  modelValue?: string | number
}
const props = defineProps<IProps>()

interface IEmits {//IEmits 接口（事件）定义可对父组件“发出的事件”，通过 defineEmits 拿到 emits，在交互时机调用即可。
  (e: 'search', v?: string | number): void
  (e: 'cancel'): void
  (e: 'clear'): void
  (e: 'update:modelValue', v?: string | number): void
  (e: 'inputClick'): void
}
const emits = defineEmits<IEmits>()//会返回一个 emits 调用器，你直接用它触发事件，父组件通过监听来接收。

const onKeypress = (e: KeyboardEvent) => {//键盘事件处理
  const ENTER_CODE = 13
  if (e.keyCode === ENTER_CODE) {
    e.preventDefault()//阻止默认行为
    emits('search', props.modelValue)
  }
}
const onClear = () => {
  emits('update:modelValue', '')
  emits('clear')
}
</script>

<template>
  <div class="op-search" :class="{ 'op-search--show-action': showAction }" :style="{ background }">
    <div class="op-search__content" :class="shape ? `op-search__content--${shape}` : ''">
      <div class="op-cell op-search__field">
        <div class="op-field__left-icon">
          <VanIcon name="search" />
        </div>
        <div class="op-cell__value">
          <div class="op-field__body">
            <input type="search" class="op-field__control" :value="modelValue" :placeholder="placeholder"
              @keypress="onKeypress" @click="emits('inputClick')"
              @input="(e) => emits('update:modelValue', (e.target as HTMLInputElement).value)" />
            <!-- 必须通过事件对象（e）来访问触发事件的元素的 value 属性。输入框的当前值只能通过 e.target.value 获取 -->
            <!-- e.target 是触发事件的 DOM 元素（此处是输入框元素） -->
            <!-- 但 TypeScript 无法自动推断其类型，所以用 as HTMLInputElement 进行类型断言，明确它是一个输入框元素。 -->
            <div class="op-field__right-icon">
              <VanIcon v-if="modelValue" name="clear" class="op-field__clear" @click="onClear" />
              <slot name="right-icon"></slot>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showAction" class="op-search__action">
      <slot name="action">
        <div @click="emits('cancel')">取消</div>
      </slot>
    </div>
  </div>
</template>

<style lang="scss">
:root {
  --op-search-padding: 10px var(--van-padding-sm); //var是Vant 的全局间距变量
  --op-search-background-color: var(--van-background-color-light);
  --op-search-content-background: var(--van-gray-1);
  --op-search-left-icon-color: var(--van-gray-6);
  --op-search-action-padding: 0 var(--van-padding-xs);
  --op-search-action-text-color: var(--van-text-color);
  --op-search-action-font-size: var(--van-font-size-md);
  --op-search-input-height: 34px;
}

.op-search {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: var(--op-search-padding);
  background: var(--op-search-background-color);

  &--show-action {
    padding-right: 0;
  }

  &__content {
    display: flex;
    flex: 1;
    padding-left: var(--van-padding-sm);
    background: var(--op-search-content-background);
    border-radius: var(--van-border-radius-sm);

    &--round {
      border-radius: var(--van-radius-max);
    }
  }

  &__action {
    padding: var(--op-search-action-padding);
    color: var(--op-search-action-text-color);
    font-size: var(--op-search-action-font-size);
    line-height: var(--op-search-input-height);
    cursor: pointer;
    user-select: none;
  }

  &__field {
    flex: 1;
    padding: 5px var(--van-padding-xs) 5px 0;
    background-color: transparent;

    .op-field__left-icon {
      color: var(--op-search-left-icon-color);
      margin-right: var(--van-padding-base);

      .van-icon {
        font-size: var(--van-field-icon-size);
      }
    }
  }
}

.op-cell {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  color: var(--van-cell-text-color);
  font-size: var(--van-cell-font-size);
  line-height: var(--van-cell-line-height);

  &__value {
    flex: 1;
    color: var(--van-cell-text-color);
    vertical-align: middle;
    word-wrap: break-word;
  }
}

.op-field {
  &__control {
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
    color: var(--van-field-input-text-color);
    line-height: inherit;
    text-align: left;
    background-color: transparent;
    resize: none;
    user-select: none;

    &::placeholder {
      color: var(--van-field-placeholder-text-color);
    }
  }

  &__body {
    display: flex;
    align-items: center;
  }

  &__right-icon {
    color: var(--van-field-right-icon-color);
    padding: 0 var(--van-padding-xs);
    line-height: inherit;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  &__clear {
    color: var(--van-field-clear-icon-color);
    font-size: var(--van-field-clear-icon-size) !important;
    cursor: pointer;
  }
}

input {

  //写在 input 选择器下，目标仅限输入框元素 使用了 WebKit 私有伪元素（只对 WebKit 内核生效）。
  //这是针对 type="search" 的输入框，在 WebKit 内核浏览器（Chrome/Edge/Safari 等）里隐藏其“原生装饰/按钮”的样式重置。
  &::-webkit-search-decoration,
  //搜索框内的装饰性元素（整体外观装饰）。
  &::-webkit-search-cancel-button,
  //搜索框内置的“×”清除按钮。
  &::-webkit-search-results-button,
  //搜索结果下拉按钮（很少见）。
  &::-webkit-search-results-decoration {
    //搜索结果相关的装饰元素。
    display: none; //将上述原生控件全部隐藏。
  }
}
</style>
