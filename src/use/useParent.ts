import type { InjectionKey } from 'vue'
import type { Child } from './useChildren'
import { inject, getCurrentInstance, onUnmounted } from 'vue'

export type ParentProvide<T> = T & {
  link(instance: Child): void
  unlink(instance: Child): void
  [key: string]: any
}

export function useParent<T>(key: InjectionKey<ParentProvide<T>>) {
  const parent = inject(key, null)

  if (!parent) {
    return {
      parent: null,
    }
  }

  const instance = getCurrentInstance()
  const child = (instance ?? null) as Child
  const { link, unlink } = parent
  link(child)
  onUnmounted(() => unlink(child))

  return {
    parent,
  }
}
