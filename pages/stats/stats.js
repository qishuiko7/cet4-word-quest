/**
 * 学习统计
 *
 * 展示累计数据与掌握度分布。掌握度按 level 0-5 分档，
 * 未学过的词计入 level 0，因此五档之和等于词库总量。
 */

var wordLib = require('../../utils/words.js');
var store = require('../../utils/store.js');

var LEVEL_LABEL = ['未学', '初识', '熟悉', '巩固', '掌握', '精通'];

Page({
  data: {
    viewState: 'loading',
    overview: {
      totalWords: 0,
      learned: 0,
      mastered: 0,
      wrongCount: 0,
      answered: 0,
      accuracy: 0,
      bestStreak: 0,
      todayAnswered: 0,
      todayCorrect: 0,
      progressPercent: 0
    },
    distribution: [],
    todayAccuracy: 0
  },

  onShow: function () {
    this.refresh();
  },

  onPullDownRefresh: function () {
    this.refresh();
    wx.stopPullDownRefresh();
  },

  refresh: function () {
    var total = wordLib.count();
    var result = store.loadOverview(total);
    if (result.error) {
      this.setData({ viewState: 'error' });
      return;
    }

    var overview = result.data;

    // 统计各掌握等级的词数
    var progressResult = store.loadProgress();
    var map = progressResult.data || {};
    var counts = [0, 0, 0, 0, 0, 0];

    for (var i = 0; i < wordLib.WORDS.length; i++) {
      var id = String(wordLib.WORDS[i].id);
      var entry = map[id];
      var level = entry ? entry.level : 0;
      if (level < 0) {
        level = 0;
      }
      if (level > 5) {
        level = 5;
      }
      counts[level] += 1;
    }

    var distribution = [];
    for (var lv = 0; lv <= 5; lv++) {
      var count = counts[lv];
      distribution.push({
        level: lv,
        label: LEVEL_LABEL[lv],
        count: count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0
      });
    }

    var todayAccuracy = overview.todayAnswered > 0
      ? Math.round((overview.todayCorrect / overview.todayAnswered) * 100)
      : 0;

    this.setData({
      viewState: 'ready',
      overview: overview,
      distribution: distribution,
      todayAccuracy: todayAccuracy
    });
  },

  /** 跳转到错词本（tabBar 页面必须用 switchTab） */
  handleGoWrong: function () {
    wx.switchTab({ url: '/pages/wrong/wrong' });
  },

  /** 清空全部记录 */
  handleReset: function () {
    var that = this;
    wx.showModal({
      title: '清空学习记录',
      content: '将删除全部掌握度、错词与统计数据，且无法恢复。确定继续？',
      confirmText: '清空',
      confirmColor: '#E5484D',
      cancelText: '取消',
      success: function (res) {
        if (!res.confirm) {
          return;
        }
        var result = store.resetAll();
        if (result.error) {
          wx.showToast({ title: '清空失败', icon: 'none' });
          return;
        }
        wx.showToast({ title: '已清空', icon: 'success' });
        that.refresh();
      }
    });
  },

  handleRetry: function () {
    this.setData({ viewState: 'loading' });
    this.refresh();
  }
});
