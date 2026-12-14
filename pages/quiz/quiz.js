/**
 * 答题页
 *
 * 状态机：loading → answering ⇄ feedback → finished
 *                     ↘ empty / error
 *
 * 每答一题立即写回本地存储（utils/store.js），
 * 因此中途退出也不会丢失已答记录。
 */

var wordLib = require('../../utils/words.js');
var store = require('../../utils/store.js');
var quizEngine = require('../../utils/quiz.js');

var QUIZ_SIZE = 10;
var BASE_SCORE = 10;
var COMBO_BONUS = 5;
var COMBO_THRESHOLD = 3;

var MODE_NAME = {
  mixed: '混合闯关',
  en2cn: '英译中',
  cn2en: '中译英',
  spell: '拼写挑战',
  wrong: '错词复习'
};

Page({
  data: {
    viewState: 'loading', // loading | answering | empty | error | finished
    mode: 'mixed',
    modeName: '',
    questions: [],
    total: 0,
    index: 0,
    current: null,
    selectedIndex: -1,
    optionStates: [],
    inputText: '',
    answered: false,
    isCorrect: false,
    correctCount: 0,
    wrongCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    progressPercent: 0,
    result: null,
    elapsedText: ''
  },

  /** 本轮开始时间戳，用于结算计时 */
  startTime: 0,

  onLoad: function (options) {
    var mode = (options && options.mode) || 'mixed';
    this.setData({
      mode: mode,
      modeName: MODE_NAME[mode] || '混合闯关'
    });
    this.startRound(mode);
  },

  /** 开始（或重新开始）一轮 */
  startRound: function (mode) {
    this.startTime = Date.now();
    this.wrongWords = [];

    var restrictIds = null;
    var count = QUIZ_SIZE;

    if (mode === 'wrong') {
      var wrongResult = store.loadWrongList();
      if (wrongResult.error) {
        this.setData({ viewState: 'error' });
        return;
      }
      var wrongIds = [];
      for (var i = 0; i < wrongResult.data.length; i++) {
        wrongIds.push(wrongResult.data[i].id);
      }
      if (wrongIds.length === 0) {
        this.setData({ viewState: 'empty' });
        return;
      }
      restrictIds = wrongIds;
      count = Math.min(QUIZ_SIZE, wrongIds.length);
    }

    var questions = quizEngine.buildQuiz({
      count: count,
      mode: mode === 'wrong' ? 'mixed' : mode,
      restrictIds: restrictIds
    });

    if (questions.length === 0) {
      this.setData({ viewState: 'empty' });
      return;
    }

    this.setData({
      viewState: 'answering',
      questions: questions,
      total: questions.length,
      index: 0,
      current: questions[0],
      selectedIndex: -1,
      optionStates: this.buildOptionStates(questions[0], -1, false),
      inputText: '',
      answered: false,
      isCorrect: false,
      correctCount: 0,
      wrongCount: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      progressPercent: 0,
      result: null
    });
  },

  /** 计算选项的视觉状态：normal / correct / wrong / dim */
  buildOptionStates: function (question, selectedIndex, answered) {
    var states = [];
    for (var i = 0; i < question.options.length; i++) {
      if (!answered) {
        states.push(i === selectedIndex ? 'selected' : 'normal');
      } else if (i === question.answerIndex) {
        states.push('correct');
      } else if (i === selectedIndex) {
        states.push('wrong');
      } else {
        states.push('dim');
      }
    }
    return states;
  },

  /** 点击选项 */
  handleOptionTap: function (event) {
    if (this.data.answered) {
      return;
    }
    var index = event.currentTarget.dataset.index;
    var question = this.data.current;
    var isCorrect = index === question.answerIndex;

    this.setData({
      selectedIndex: index,
      optionStates: this.buildOptionStates(question, index, true)
    });
    this.settle(question, isCorrect);
  },

  /** 拼写输入 */
  handleSpellInput: function (event) {
    this.setData({ inputText: event.detail.value });
  },

  /** 提交拼写答案 */
  handleSpellSubmit: function () {
    if (this.data.answered) {
      return;
    }
    var text = (this.data.inputText || '').trim();
    if (!text) {
      wx.showToast({ title: '先输入单词', icon: 'none' });
      return;
    }
    var question = this.data.current;
    var isCorrect = quizEngine.checkSpell(text, question.answerText);
    this.settle(question, isCorrect);
  },

  /** 结算单题：写存储、更新计分 */
  settle: function (question, isCorrect) {
    var correctCount = this.data.correctCount;
    var wrongCount = this.data.wrongCount;
    var combo = this.data.combo;
    var maxCombo = this.data.maxCombo;
    var score = this.data.score;

    if (isCorrect) {
      correctCount += 1;
      combo += 1;
      if (combo > maxCombo) {
        maxCombo = combo;
      }
      score += BASE_SCORE;
      if (combo >= COMBO_THRESHOLD) {
        score += COMBO_BONUS;
      }
    } else {
      wrongCount += 1;
      combo = 0;
      if (!this.wrongWords) {
        this.wrongWords = [];
      }
      this.wrongWords.push({
        word: question.word.word,
        phonetic: question.word.phonetic,
        meaning: question.word.meaning
      });
    }

    // 立即落盘，避免中途退出丢记录
    store.recordAnswer(question.id, isCorrect);

    this.setData({
      answered: true,
      isCorrect: isCorrect,
      correctCount: correctCount,
      wrongCount: wrongCount,
      combo: combo,
      maxCombo: maxCombo,
      score: score
    });
  },

  /** 下一题 */
  handleNext: function () {
    var nextIndex = this.data.index + 1;

    if (nextIndex >= this.data.total) {
      this.finish();
      return;
    }

    var nextQuestion = this.data.questions[nextIndex];
    this.setData({
      index: nextIndex,
      current: nextQuestion,
      selectedIndex: -1,
      optionStates: this.buildOptionStates(nextQuestion, -1, false),
      inputText: '',
      answered: false,
      isCorrect: false,
      progressPercent: Math.round((nextIndex / this.data.total) * 100)
    });
  },

  /** 本轮结束，生成结算数据 */
  finish: function () {
    var elapsedMs = Date.now() - this.startTime;
    var seconds = Math.round(elapsedMs / 1000);
    var elapsedText = seconds >= 60
      ? Math.floor(seconds / 60) + ' 分 ' + (seconds % 60) + ' 秒'
      : seconds + ' 秒';

    var total = this.data.total;
    var correctCount = this.data.correctCount;
    var accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    // 本轮答错的词，在 settle 中逐题累积
    var wrongWords = this.wrongWords || [];

    var grade = '继续加油';
    if (accuracy >= 90) {
      grade = '状态极佳';
    } else if (accuracy >= 70) {
      grade = '表现不错';
    } else if (accuracy >= 50) {
      grade = '还需巩固';
    }

    this.setData({
      viewState: 'finished',
      progressPercent: 100,
      elapsedText: elapsedText,
      result: {
        total: total,
        correct: correctCount,
        wrong: this.data.wrongCount,
        accuracy: accuracy,
        score: this.data.score,
        maxCombo: this.data.maxCombo,
        grade: grade,
        wrongWords: wrongWords
      }
    });

    // 供其他页面读取
    getApp().globalData.lastSession = this.data.result;
  },

  /** 重开一轮 */
  handleRestart: function () {
    this.startRound(this.data.mode);
  },

  /** 返回首页 */
  handleBackHome: function () {
    wx.navigateBack({
      delta: 1,
      fail: function () {
        wx.switchTab({ url: '/pages/index/index' });
      }
    });
  },

  /** 退出确认 */
  handleQuit: function () {
    var that = this;
    wx.showModal({
      title: '退出本轮？',
      content: '已答题目已保存，未答部分不会记录。',
      confirmText: '退出',
      cancelText: '继续答',
      success: function (res) {
        if (res.confirm) {
          that.handleBackHome();
        }
      }
    });
  }
});
