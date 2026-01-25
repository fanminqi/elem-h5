//基于浏览器原生 IntersectionObserver API 实现图片懒加载

//IntersectionObserver API：浏览器原生 API，
// 用于「异步监听目标元素与视口（或根元素）的交集状态」（即元素是否进入 / 离开视口），
// 性能远优于传统的 scroll 事件监听（不阻塞主线程）。
import type { App } from 'vue'
//App：Vue 应用实例的类型（对应 createApp() 创建的实例）。
//DirectiveBinding：Vue 自定义指令的「绑定信息」类型（包含指令的绑定值、修饰符等）。
const vlazy = (observer: IntersectionObserver) => {
  return {
    beforeMount: (el: HTMLImageElement, binding) => {
      //在绑定指令的 DOM 元素（这里是 <img>）挂载到 DOM 树之前执行。
      //el：绑定指令的目标元素，类型断言为 HTMLImageElement（明确是图片元素，TypeScript 类型安全）。
      //binding：指令的绑定信息对象（包含指令的绑定值、修饰符、参数等）。
      el.classList.add('op-lazyload')
      //给图片元素添加 op-lazyload 类名（用于设置「加载中」的样式，比如占位图、加载动画，避免图片加载前显示空白）。
      const { value } = binding
      //解构 binding.value：即指令绑定的「真实图片地址」（比如 <img v-lazy="imgUrl"> 中的 imgUrl）。
      //<img data-origin="value" />
      el.dataset.origin = value
      //把真实图片地址存储到图片元素的「自定义数据属性 data-origin」中（而非直接赋值给 el.src）。
      observer.observe(el)
      //让观察器 observer 开始「监听当前图片元素」
    },
  }
}

const lazyPlugin = {
  //这是 Vue 插件的核心对象，install 方法是 Vue 插件的「入口方法」，
  // 当项目中执行 app.use(lazyPlugin) 时，会自动调用这个方法，完成插件初始化。
  install(app: App) {
    //插件安装入口，参数 app 是 Vue 应用实例（即 createApp(App) 创建的实例）。
    // 创建 IntersectionObserver 实例
    const observer = new IntersectionObserver(
      //创建「交集观察器实例」，接收两个参数：「回调函数」和「配置对象」。
      (entries) => {
        // 交集状态变化时的回调函数
        entries.forEach((item) => {
          //遍历每个被监听元素的交集状态对象（item 是单个元素的交集信息）。
          if (item.isIntersecting) {
            // 元素进入视口：开始加载图片
            const el = item.target as HTMLImageElement
            //item.target 是当前交集状态变化的 DOM 元素（即之前监听的 <img>），类型断言为 HTMLImageElement。
            el.src = el.dataset.origin as string
            //把之前存储在 data-origin 中的「真实图片地址」赋值给 el.src，浏览器会立即发起图片请求，开始加载图片。
            el.classList.remove('op-lazyload')
            //移除「加载中」样式类（op-lazyload），此时图片已开始加载，不再需要占位样式。
            observer.unobserve(el)
            //停止监听当前图片元素：图片一旦开始加载，就不需要再监听（避免重复触发加载），节省性能。
          }
        })
      },
      {
        rootMargin: '0px 0px -100px 0px', //视口底部向内缩进 100px。：图片元素进入「视口底部上方 100px 范围内」时，就触发加载（而非完全进入视口才加载）
      },
      //调整「视口的有效范围」，默认视口是浏览器窗口，rootMargin 用于扩展 / 收缩视口的边界（格式：上 右 下 左）。
    )

    // 注册自定义指令 v-lazy
    app.directive('lazy', vlazy(observer))
  },
}

export default lazyPlugin
