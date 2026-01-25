export interface IPaginate {
  _page: number
  _limit: number
}

export interface IList<T> {
  data: T[] // 列表数据数组，元素类型由泛型T决定
  total: number // 总条数（分页用）
}
