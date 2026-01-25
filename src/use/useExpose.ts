import { getCurrentInstance } from 'vue'
import { extend } from '@/utils/basic'

export function useExpose<T = Record<string, any>>(apis: T) {
  const instance = getCurrentInstance() //获取到当前swipeitem组件实例
  if (instance) {
    extend(instance, apis)
  }
}
