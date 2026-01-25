// .eslintrc.cjs
require('@rushstack/eslint-patch/modern-module-resolution')

module.exports = {
  root: true, // 根级配置，不再向上查找
  env: {
    browser: true, // 支持浏览器环境
    es2021: true, // 支持 ES2021 语法
    node: true // 支持 Node 环境（如配置文件）
  },
  extends: [
    'plugin:vue/vue3-essential', // Vue3 基础必备规则（模板、组件等）
    'eslint:recommended', // ESLint 官方推荐 JS 规则
    '@vue/eslint-config-typescript/recommended', // Vue + TS 推荐规则
    '@vue/eslint-config-prettier' // 整合 Prettier，关闭冲突规则
  ],
  parserOptions: {
    ecmaVersion: 'latest' // 支持最新 ES 语法
  },
  rules: {
    // 自定义规则（根据需求调整，0=关闭，1=警告，2=错误）
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off', // 生产环境警告 console
    'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off', // 生产环境警告 debugger
    'vue/multi-word-component-names': 'off', // 关闭组件名必须多单词（可选，根据团队规范）
    '@typescript-eslint/no-unused-vars': 'warn',// 未使用的变量仅警告（避免开发时频繁报错）
    
  }
};