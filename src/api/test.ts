import axios from './base' //引入创建的axios实例
export const fetchTest = () => {
  return axios.get('test')
}
