/**
 * 小程序入口
 *
 * 这里只保存跨页面共享的少量状态（例如最近一次答题结果），
 * 学习进度、错词、统计等持久化数据统一由 utils/store.js 管理。
 */

try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

App({
  globalData: {
    appName: '四级单词闯关',
    /** 最近一轮答题的结算数据，供结算页读取 */
    lastSession: null
  },

  onLaunch: function () {
    // 启动时不做网络请求，本地存储按需读取，保证冷启动速度
  }
});
