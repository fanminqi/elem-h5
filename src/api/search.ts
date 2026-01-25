//封装获取搜索数据请求函数
import axios from './base'
import type { ISearchResultList } from '@/types'
export function fetchSearchData(key = '') {
  //key 是搜索关键词参数，用于接收用户输入的搜索内容；
  // 若调用函数时未传递 key（如用户未输入关键词），则默认使用空字符串，避免参数为 undefined 导致接口报错。
  return axios.get<ISearchResultList, ISearchResultList>('home_search', {
    params: { _label_like: key },
    //_label_like 是接口定义的 “搜索字段标识” key 是传递给接口的 “搜索关键词”
    //会将对象中的键值对，自动拼接到接口 URL 的末尾（格式为 ?键1=值1&键2=值2）；
  })
  //return 将 axios 请求返回的 “Promise 对象” 传递给调用者，方便后续通过 then（成功）或 catch（失败）处理请求结果。
}
