/**
 * 本地存储层
 *
 * 统一封装 wx.getStorageSync / wx.setStorageSync，对外只暴露
 * 返回 { data, error } 的方法，不抛异常、不 reject，便于页面统一处理失败分支。
 *
 * 存储结构：
 *   cet4_progress_v1  { "<wordId>": { level, correct, wrong, lastSeen } }
 *   cet4_stats_v1     { answered, correct, streak, bestStreak, todayDate, todayAnswered, todayCorrect }
 *
 * 掌握度 level 取值 0-5：
 *   答对 +1（上限 5），答错 -1（下限 0）。level >= 4 视为已掌握。
 */

var KEY_PROGRESS = 'cet4_progress_v1';
var KEY_STATS = 'cet4_stats_v1';

var MAX_LEVEL = 5;
var MASTERED_LEVEL = 4;

/** 今天的日期字符串，用于判断是否跨天 */
function todayStr() {
  var d = new Date();
  var m = d.getMonth() + 1;
  var day = d.getDate();
  return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
}

function emptyStats() {
  return {
    answered: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    todayDate: todayStr(),
    todayAnswered: 0,
    todayCorrect: 0
  };
}

/** 读取进度表；存储损坏时返回空表而不是崩溃 */
function loadProgress() {
  try {
    var raw = wx.getStorageSync(KEY_PROGRESS);
    if (!raw || typeof raw !== 'object') {
      return { data: {}, error: null };
    }
    return { data: raw, error: null };
  } catch (e) {
    return { data: {}, error: 'CLIENT_EXCEPTION' };
  }
}

function saveProgress(map) {
  try {
    wx.setStorageSync(KEY_PROGRESS, map);
    return { data: map, error: null };
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
}

/** 读取统计；若已跨天，自动清零今日计数 */
function loadStats() {
  try {
    var raw = wx.getStorageSync(KEY_STATS);
    var stats = emptyStats();
    if (raw && typeof raw === 'object') {
      stats.answered = raw.answered || 0;
      stats.correct = raw.correct || 0;
      stats.streak = raw.streak || 0;
      stats.bestStreak = raw.bestStreak || 0;
      stats.todayDate = raw.todayDate || todayStr();
      stats.todayAnswered = raw.todayAnswered || 0;
      stats.todayCorrect = raw.todayCorrect || 0;
    }
    if (stats.todayDate !== todayStr()) {
      stats.todayDate = todayStr();
      stats.todayAnswered = 0;
      stats.todayCorrect = 0;
    }
    return { data: stats, error: null };
  } catch (e) {
    return { data: emptyStats(), error: 'CLIENT_EXCEPTION' };
  }
}

function saveStats(stats) {
  try {
    wx.setStorageSync(KEY_STATS, stats);
    return { data: stats, error: null };
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
}

/**
 * 记录一次作答，同时更新掌握度与统计。
 * @param {number} wordId
 * @param {boolean} isCorrect
 * @returns {{data: {level: number, stats: object} | null, error: string | null}}
 */
function recordAnswer(wordId, isCorrect) {
  if (!wordId || typeof wordId !== 'number') {
    return { data: null, error: 'INVALID_ID' };
  }

  var progressResult = loadProgress();
  if (progressResult.error) {
    return { data: null, error: progressResult.error };
  }
  var map = progressResult.data;
  var key = String(wordId);
  var entry = map[key] || { level: 0, correct: 0, wrong: 0, lastSeen: 0 };

  if (isCorrect) {
    entry.level = Math.min(MAX_LEVEL, entry.level + 1);
    entry.correct += 1;
  } else {
    entry.level = Math.max(0, entry.level - 1);
    entry.wrong += 1;
  }
  entry.lastSeen = Date.now();
  map[key] = entry;

  var saveResult = saveProgress(map);
  if (saveResult.error) {
    return { data: null, error: saveResult.error };
  }

  var statsResult = loadStats();
  var stats = statsResult.data;
  stats.answered += 1;
  stats.todayAnswered += 1;
  if (isCorrect) {
    stats.correct += 1;
    stats.todayCorrect += 1;
    stats.streak += 1;
    if (stats.streak > stats.bestStreak) {
      stats.bestStreak = stats.streak;
    }
  } else {
    stats.streak = 0;
  }
  saveStats(stats);

  return { data: { level: entry.level, stats: stats }, error: null };
}

/**
 * 取错词列表，按「错得多、掌握得差」优先排序。
 * @returns {{data: Array, error: string | null}}
 */
function loadWrongList() {
  var result = loadProgress();
  if (result.error) {
    return { data: [], error: result.error };
  }
  var map = result.data;
  var list = [];
  var keys = Object.keys(map);
  for (var i = 0; i < keys.length; i++) {
    var entry = map[keys[i]];
    // 答错过、且尚未掌握的词才算错词
    if (entry.wrong > 0 && entry.level < MASTERED_LEVEL) {
      list.push({
        id: Number(keys[i]),
        level: entry.level,
        wrong: entry.wrong,
        correct: entry.correct,
        lastSeen: entry.lastSeen
      });
    }
  }
  list.sort(function (a, b) {
    if (b.wrong !== a.wrong) {
      return b.wrong - a.wrong;
    }
    return a.level - b.level;
  });
  return { data: list, error: null };
}

/** 从错词本移除一个词（清零其错误计数并提升到已掌握） */
function removeWrong(wordId) {
  var result = loadProgress();
  if (result.error) {
    return { data: null, error: result.error };
  }
  var map = result.data;
  var key = String(wordId);
  if (!map[key]) {
    return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  }
  map[key].level = MASTERED_LEVEL;
  map[key].wrong = 0;
  return saveProgress(map);
}

/** 汇总概览数据，供首页与统计页使用 */
function loadOverview(totalWords) {
  var progressResult = loadProgress();
  var statsResult = loadStats();
  var map = progressResult.data || {};
  var stats = statsResult.data;

  var learned = 0;
  var mastered = 0;
  var keys = Object.keys(map);
  for (var i = 0; i < keys.length; i++) {
    var level = map[keys[i]].level || 0;
    if (level > 0) {
      learned += 1;
    }
    if (level >= MASTERED_LEVEL) {
      mastered += 1;
    }
  }

  var wrongResult = loadWrongList();
  var accuracy = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  return {
    data: {
      totalWords: totalWords || 0,
      learned: learned,
      mastered: mastered,
      wrongCount: wrongResult.data.length,
      answered: stats.answered,
      accuracy: accuracy,
      streak: stats.streak,
      bestStreak: stats.bestStreak,
      todayAnswered: stats.todayAnswered,
      todayCorrect: stats.todayCorrect,
      progressPercent: totalWords ? Math.round((mastered / totalWords) * 100) : 0
    },
    error: progressResult.error || statsResult.error || wrongResult.error || null
  };
}

/** 清空全部学习记录 */
function resetAll() {
  try {
    wx.removeStorageSync(KEY_PROGRESS);
    wx.removeStorageSync(KEY_STATS);
    return { data: true, error: null };
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
}

module.exports = {
  MASTERED_LEVEL: MASTERED_LEVEL,
  MAX_LEVEL: MAX_LEVEL,
  todayStr: todayStr,
  loadProgress: loadProgress,
  saveProgress: saveProgress,
  loadStats: loadStats,
  saveStats: saveStats,
  recordAnswer: recordAnswer,
  loadWrongList: loadWrongList,
  removeWrong: removeWrong,
  loadOverview: loadOverview,
  resetAll: resetAll
};
