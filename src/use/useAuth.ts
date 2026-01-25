// 组合式登录逻辑封装
//封装「登录请求 + 状态存储」「登出 + 状态清除」逻辑，屏蔽底层接口调用和状态管理细节，组件只需调用 login/logout 方法即可。
import { computed } from 'vue' //用于响应式获取用户状态
import { useUserStore } from '@/stores/user'
import type { ILoginInfo } from '@/types'
import { auth } from '@/api/user' //导入封装的登录接口auth 发送 POST 请求到登录接口，返回 token 和 userInfo）

export function useAuth() {
  const store = useUserStore()
  const user = computed(() => store.getUserInfo)
  const login = async (data: ILoginInfo) => {
    const { token, userInfo } = await auth(data)
    store.setInfo({ token, userInfo })
  }
  const logout = () => {
    // 核心功能：清除用户登录状态（登出逻辑）
    store.removeInfo()
  }
  return {
    user,
    login,
    logout,
  }
}
