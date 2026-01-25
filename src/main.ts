import { createApp } from 'vue'
import { createPinia } from 'pinia'
import {
  Tabbar,
  TabbarItem,
  Search,
  Icon,
  Loading,
  Skeleton,
  Tabs,
  Tab,
  Sticky,
  NavBar,
  Form,
  CellGroup,
  Field,
  Button,
  ActionSheet,
  Sidebar,
  SidebarItem,
  Popup,
  Checkbox,
  CheckboxGroup,
} from 'vant'
import 'vant/lib/index.css' //引入vant组件样式
// import './style.css'
import App from './App.vue'
import router from './router'
import './assets/common.scss'
import lazyPlugin from './directives/lazyLoading'

const rootValue = 16
const rootWidth = 390 //定义设计稿的基准宽度为 390px
const deviceWidth = document.documentElement.clientWidth //获取当前设备的实际屏幕宽度（单位：px）
document.documentElement.style.fontSize = (deviceWidth * rootValue) / rootWidth + 'px'
//根据设备实际宽度与设计稿基准宽度的比例，动态设置 <html> 元素的字体大小。
//设备实际宽度 ÷ 设计稿宽度 × 基准值（16px）
const app = createApp(App).use(router)
app.use(createPinia())
app.use(Tabbar)
app.use(TabbarItem)
app.use(Search)
app.use(Icon)
app.use(Loading)
app.use(Skeleton)
app.use(Tabs)
app.use(Tab)
app.use(Sticky)
app.use(NavBar)
app.use(Form)
app.use(CellGroup)
app.use(Field)
app.use(Button)
app.use(ActionSheet)
app.use(Sidebar)
app.use(SidebarItem)
app.use(Popup)
app.use(Checkbox)
app.use(CheckboxGroup)
app.use(lazyPlugin)
app.mount('#app')
