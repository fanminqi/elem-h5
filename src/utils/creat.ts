//实现了一套 CSS 命名规范的工具函数，主要用于生成符合 BEM 命名规范的类名，同时支持命名空间前缀。
export function createBEM(name: string) {
  //作用：生成一个用于拼接 BEM 规范类名的工具函数。
  return (el?: string, mods?: Record<string, boolean>) => {
    let result = `${name}${el ? `__${el}` : ''}`
    if (mods) {
      const modsStr = Object.keys(mods) //用于获取对象自身的所有可枚举属性名，返回一个由属性名组成的数组。
        .filter((mod) => mods[mod]) //只保留属性值为 true 的修饰符
        .map((mod) => ` ${result}--${mod}`) //每个修饰符 mod 拼接成 BEM 规范的修饰符格式
        .join('')
      result += modsStr
    }
    return result
  }
}
export function createNamespace(name: string) {
  //作用：创建带命名空间的 BEM 工具，为类名统一添加前缀，避免样式冲突。
  const prefixedName = `op-${name}`
  return [prefixedName, createBEM(prefixedName)] as const
  //带前缀的基础名称（如 op-button）
  //基于该前缀生成的 BEM 工具函数（即 createBEM 返回的函数）
}

//这两个函数配合使用，可快速生成规范化的 CSS 类名，适合在组件库开发中使用
