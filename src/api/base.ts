import axios from 'axios'
import { showDialog } from 'vant'
//创建axios的实例instance
const instance = axios.create({
  baseURL: '/api',
})
//为 axios 实例 instance 添加响应拦截器
//响应拦截器会在接收到后端响应后执行，可以对响应数据进行统一处理。
instance.interceptors.response.use((response) => {
  const { data: _data } = response //从 response（后端返回的响应对象）中解构出 data 字段，并将其重命名为 _data
  const { data, code, msg } = _data //从 _data 中进一步解构出 data（业务数据）、code（状态码，用于标识请求是否成功，如 0 表示成功）、msg（提示信息，如请求失败的原因）。
  if (code !== 0) {
    showDialog({
      message: msg,
    })
    return Promise.reject(msg) //若业务请求失败，返回一个被拒绝的 Promise，并携带 msg 信息，使得调用该请求的地方可以捕获到失败原因。
  }
  return data //成功则返回data
})
export default instance
