/**
 * 首页：学习概览与模式入口
 *
 * 数据来源全部是本地存储（utils/store.js），不做网络请求。
 * onShow 时刷新，保证从答题页、错词本返回后数字是最新的。
 */

var wordLib = require('../../utils/words.js');
var store = require('../../utils/store.js');

/** 按当前时间给出问候语 */
function greetingOf(hour) {
  if (hour >= 5 && hour < 11) {
    return '早上好';
  }
  if (hour >= 11 && hour < 14) {
    return '中午好';
  }
  if (hour >= 14 && hour < 18) {
    return '下午好';
  }
  if (hour >= 18 && hour < 23) {
    return '晚上好';
  }
  return '夜深了';
}

/** 格式化为「12月14日 周一」 */
function formatDate(date) {
  var weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + weekdays[date.getDay()];
}

Page({
  data: {
    viewState: 'loading', // loading | ready | error
    greeting: '',
    dateText: '',
    overview: {
      totalWords: 0,
      learned: 0,
      mastered: 0,
      wrongCount: 0,
      answered: 0,
      accuracy: 0,
      streak: 0,
      todayAnswered: 0,
      progressPercent: 0
    },
    modes: [],
    quizSize: 10,
    tipText: ''
  },

  onLoad: function () {
    var now = new Date();
    this.setData({
      greeting: greetingOf(now.getHours()),
      dateText: formatDate(now)
    });
  },

  onShow: function () {
    this.refresh();
  },

  /** 读取本地数据并刷新界面 */
  refresh: function () {
    var result = store.loadOverview(wordLib.count());
    if (result.error) {
      this.setData({ viewState: 'error' });
      return;
    }

    var overview = result.data;
    var modes = [
      {
        key: 'en2cn',
        name: '英译中',
        desc: '看单词选释义',
        icon: 'A',
        accent: 'blue'
      },
      {
        key: 'cn2en',
        name: '中译英',
        desc: '看释义选单词',
        icon: '中',
        accent: 'purple'
      },
      {
        key: 'spell',
        name: '拼写挑战',
        desc: '动手拼出单词',
        icon: '⌨',
        accent: 'orange'
      },
      {
        key: 'wrong',
        name: '错词复习',
        desc: overview.wrongCount > 0 ? overview.wrongCount + ' 个待攻克' : '暂无错词',
        icon: '◎',
        accent: 'red',
        disabled: overview.wrongCount === 0
      }
    ];

    var tipText = '词库共 ' + overview.totalWords + ' 词';
    if (overview.answered === 0) {
      tipText = '第一次来？从「英译中」开始最轻松';
    } else if (overview.streak >= 3) {
      tipText = '连续答对 ' + overview.streak + ' 题，状态正好';
    } else if (overview.wrongCount > 0) {
      tipText = '有 ' + overview.wrongCount + ' 个错词等你复习';
    }

    this.setData({
      viewState: 'ready',
      overview: overview,
      modes: modes,
      tipText: tipText
    });
  },

  /** 开始混合模式闯关 */
  startQuiz: function () {
    wx.navigateTo({
      url: '/pages/quiz/quiz?mode=mixed'
    });
  },

  /** 按指定模式开始 */
  startMode: function (event) {
    var mode = event.currentTarget.dataset.mode;
    var disabled = event.currentTarget.dataset.disabled;

    if (disabled) {
      wx.showToast({
        title: '暂无错词，先去闯关吧',
        icon: 'none'
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/quiz/quiz?mode=' + mode
    });
  },

  /** 错误态重试 */
  handleRetry: function () {
    this.setData({ viewState: 'loading' });
    this.refresh();
  }
});
