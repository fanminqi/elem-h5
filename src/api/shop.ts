//获取店铺列表
import axios from './base'
import type { IShop, IList, IShopDetail } from '@/types'
export const fetchShoplist = ({ _page, _limit }) => {
  //使用对象解构接收参数，_page是当前页码，_limit是每页条数
  return axios.get<IList<IShop>, IList<IShop>>('shop_list', {
    //第一个泛型：响应数据的类型 第二个泛型：整个响应对象的类型
    params: {
      _page,
      _limit,
    },
  })
}

export const fetchShopPageData = (id: string) => {
  return axios.get<IShopDetail, IShopDetail>('shop_page', {
    params: { id },
  })
}
