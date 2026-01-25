export interface ILoginInfo {
  username: string
  password: string
} //约束登录表单提交的数据结构，一定要有 username 和 password。
export interface IUserInfo {
  id: number | string
  avatar: string
  nickname: string
}
export interface IAuth {
  userInfo: IUserInfo
  token: string
} //约束后端登录成功返回的结构，必须包含 userInfo 和 token。
