import type { InjectionKey } from 'vue'
import type { ParentProvide } from './useParent'
import { reactive, provide } from 'vue'

export type NotNullChild = Record<string, any>
export type Child = NotNullChild | null

export function useChildren<T>(key: InjectionKey<ParentProvide<T>>) {
  const children = reactive<NotNullChild[]>([])

  const linkChildren = (value?: T) => {
    const link = (child: Child) => {
      if (child) {
        children.push(child)
      }
    }

    const unlink = (child: Child) => {
      if (!child) return
      const index = children.indexOf(child)
      children.splice(index, 1)
    }

    provide(key, {
      link,
      unlink,
      ...value,
    })
  }

  return {
    children,
    linkChildren,
  }
}
