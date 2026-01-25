module.exports = {
  //定义 PostCSS 要使用的插件配置，所有 PostCSS 插件的配置都在这个对象中声明。
  plugins: {
    autoprefixer: {
      overrideBrowserslist: ['Android>=4.0', 'ios>=7'], //指定 autoprefixer 要兼容的浏览器范围
    }, //该插件的功能是根据目标浏览器，自动为 CSS 属性添加浏览器前缀
    'postcss-pxtorem': {
      rootValue: 16, //根节点的fontsize
      propList: ['*'], //所有 CSS 属性的 px 单位都会被转换
      selectorBlackList: [':root'], //选择器黑名单
    }, //该插件用于将 CSS 中的 px 单位转换为 rem 单位
  },
}
