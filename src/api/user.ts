// 封装登录接口
import type { ILoginInfo, IAuth } from '@/types'
import axios from './base'
export const auth = ({ username, password }: ILoginInfo) => {
  return axios.post<IAuth, IAuth>('auth', {
    //请求返回的业务数据类型是 IAuth； 拦截器解包后的返回值类型也是 IAuth。
    username,
    password,
  }) //参数结构通过 ILoginInfo 约束，保证一定带 username、password。
}
