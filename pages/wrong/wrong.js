/**
 * 错词本
 *
 * 展示「答错过且尚未掌握」的词，按错误次数降序排列。
 * 支持单个移除与整本专项复习。
 */

var wordLib = require('../../utils/words.js');
var store = require('../../utils/store.js');

Page({
  data: {
    viewState: 'loading', // loading | ready | empty | error
    list: [],
    total: 0,
    topWrong: 0
  },

  onShow: function () {
    this.refresh();
  },

  onPullDownRefresh: function () {
    this.refresh();
    wx.stopPullDownRefresh();
  },

  refresh: function () {
    var result = store.loadWrongList();
    if (result.error) {
      this.setData({ viewState: 'error' });
      return;
    }

    var raw = result.data;
    if (raw.length === 0) {
      this.setData({ viewState: 'empty', list: [], total: 0, topWrong: 0 });
      return;
    }

    // 把 id 关联回词库，补齐单词、音标、释义
    var list = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var word = wordLib.findById(item.id);
      if (!word) {
        continue;
      }
      list.push({
        id: item.id,
        word: word.word,
        phonetic: word.phonetic,
        pos: word.pos,
        meaning: word.meaning,
        wrong: item.wrong,
        correct: item.correct,
        level: item.level,
        levelText: item.level + '/5'
      });
    }

    this.setData({
      viewState: 'ready',
      list: list,
      total: list.length,
      topWrong: list.length > 0 ? list[0].wrong : 0
    });
  },

  /** 整本复习 */
  handleReview: function () {
    if (this.data.total === 0) {
      wx.showToast({ title: '暂无错词', icon: 'none' });
      return;
    }
    wx.navigateTo({
      url: '/pages/quiz/quiz?mode=wrong'
    });
  },

  /** 移除单个错词 */
  handleRemove: function (event) {
    var id = event.currentTarget.dataset.id;
    var word = event.currentTarget.dataset.word;
    var that = this;

    wx.showModal({
      title: '移出错词本',
      content: '把「' + word + '」标记为已掌握？',
      confirmText: '移出',
      cancelText: '取消',
      success: function (res) {
        if (!res.confirm) {
          return;
        }
        var result = store.removeWrong(id);
        if (result.error) {
          wx.showToast({ title: '操作失败，请重试', icon: 'none' });
          return;
        }
        wx.showToast({ title: '已移出', icon: 'success' });
        that.refresh();
      }
    });
  },

  /** 去闯关 */
  handleGoQuiz: function () {
    wx.switchTab({ url: '/pages/index/index' });
  },

  handleRetry: function () {
    this.setData({ viewState: 'loading' });
    this.refresh();
  }
});
