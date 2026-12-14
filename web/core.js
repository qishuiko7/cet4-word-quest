/**
 * 四级单词闯关 · 网页版核心逻辑
 *
 * 移植自小程序 utils/store.js 与 utils/quiz.js，算法完全一致。
 * 唯一差异：wx.getStorageSync / wx.setStorageSync 换成 localStorage，
 * 因为浏览器没有小程序的存储 API。
 *
 * 对外暴露 window.Core
 */

(function (global) {
  'use strict';

  var WORDS = global.WORDS;
  var KEY_PROGRESS = 'cet4_progress_v1';
  var KEY_STATS = 'cet4_stats_v1';
  var MAX_LEVEL = 5;
  var MASTERED_LEVEL = 4;

  // ---------------------------------------------------------------- 存储
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function todayStr() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function emptyStats() {
    return {
      answered: 0, correct: 0, streak: 0, bestStreak: 0,
      todayDate: todayStr(), todayAnswered: 0, todayCorrect: 0
    };
  }

  function loadProgress() {
    return readJSON(KEY_PROGRESS, {});
  }

  function loadStats() {
    var stats = emptyStats();
    var raw = readJSON(KEY_STATS, null);
    if (raw) {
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
    return stats;
  }

  /** 记录一次作答，更新掌握度与统计 */
  function recordAnswer(wordId, isCorrect) {
    var map = loadProgress();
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
    writeJSON(KEY_PROGRESS, map);

    var stats = loadStats();
    stats.answered += 1;
    stats.todayAnswered += 1;
    if (isCorrect) {
      stats.correct += 1;
      stats.todayCorrect += 1;
      stats.streak += 1;
      if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
    } else {
      stats.streak = 0;
    }
    writeJSON(KEY_STATS, stats);

    return { level: entry.level, stats: stats };
  }

  /** 错词列表：答错过且未掌握 */
  function loadWrongList() {
    var map = loadProgress();
    var list = [];
    Object.keys(map).forEach(function (k) {
      var e = map[k];
      if (e.wrong > 0 && e.level < MASTERED_LEVEL) {
        list.push({
          id: Number(k), level: e.level, wrong: e.wrong,
          correct: e.correct, lastSeen: e.lastSeen
        });
      }
    });
    list.sort(function (a, b) {
      if (b.wrong !== a.wrong) return b.wrong - a.wrong;
      return a.level - b.level;
    });
    return list;
  }

  function removeWrong(wordId) {
    var map = loadProgress();
    var key = String(wordId);
    if (!map[key]) return false;
    map[key].level = MASTERED_LEVEL;
    map[key].wrong = 0;
    return writeJSON(KEY_PROGRESS, map);
  }

  function loadOverview() {
    var total = WORDS.length;
    var map = loadProgress();
    var stats = loadStats();
    var learned = 0;
    var mastered = 0;
    Object.keys(map).forEach(function (k) {
      var lv = map[k].level || 0;
      if (lv > 0) learned += 1;
      if (lv >= MASTERED_LEVEL) mastered += 1;
    });
    var wrongCount = loadWrongList().length;
    return {
      totalWords: total,
      learned: learned,
      mastered: mastered,
      wrongCount: wrongCount,
      answered: stats.answered,
      accuracy: stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0,
      streak: stats.streak,
      bestStreak: stats.bestStreak,
      todayAnswered: stats.todayAnswered,
      todayCorrect: stats.todayCorrect,
      progressPercent: total ? Math.round((mastered / total) * 100) : 0
    };
  }

  function loadDistribution() {
    var map = loadProgress();
    var labels = ['未学', '初识', '熟悉', '巩固', '掌握', '精通'];
    var counts = [0, 0, 0, 0, 0, 0];
    WORDS.forEach(function (w) {
      var e = map[String(w.id)];
      var lv = e ? e.level : 0;
      if (lv < 0) lv = 0;
      if (lv > 5) lv = 5;
      counts[lv] += 1;
    });
    return counts.map(function (c, i) {
      return {
        level: i,
        label: labels[i],
        count: c,
        percent: WORDS.length ? Math.round((c / WORDS.length) * 100) : 0
      };
    });
  }

  function resetAll() {
    try {
      localStorage.removeItem(KEY_PROGRESS);
      localStorage.removeItem(KEY_STATS);
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---------------------------------------------------------------- 出题
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /** 掌握度加权抽词 */
  function pickWords(count, restrictIds) {
    var map = loadProgress();
    var pool = [];
    WORDS.forEach(function (w) {
      if (restrictIds && restrictIds.indexOf(w.id) === -1) return;
      var entry = map[String(w.id)];
      var level = entry ? entry.level : 0;
      var weight = (MAX_LEVEL - level) + 1;
      if (entry && entry.wrong > 0) weight += Math.min(2, entry.wrong);
      for (var k = 0; k < weight; k++) pool.push(w);
    });

    var picked = [];
    var used = {};
    var shuffled = shuffle(pool);
    for (var i = 0; i < shuffled.length && picked.length < count; i++) {
      if (used[shuffled[i].id]) continue;
      used[shuffled[i].id] = true;
      picked.push(shuffled[i]);
    }
    return picked;
  }

  /** 干扰项：优先同词性，排除释义相同的词 */
  function buildDistractors(target, field) {
    var samePos = [];
    var others = [];
    WORDS.forEach(function (w) {
      if (w.id === target.id) return;
      if (w[field] === target[field]) return;
      if (w.pos === target.pos) samePos.push(w);
      else others.push(w);
    });
    var source = shuffle(samePos).concat(shuffle(others));
    var result = [];
    var seen = {};
    seen[target[field]] = true;
    for (var i = 0; i < source.length && result.length < 3; i++) {
      var text = source[i][field];
      if (seen[text]) continue;
      seen[text] = true;
      result.push(source[i]);
    }
    return result;
  }

  function makeChoiceQuestion(word, type) {
    var isEn2Cn = type === 'en2cn';
    var answerField = isEn2Cn ? 'meaning' : 'word';
    var promptField = isEn2Cn ? 'word' : 'meaning';

    var distractors = buildDistractors(word, answerField);
    var optionWords = shuffle([word].concat(distractors));
    var options = [];
    var answerIndex = 0;
    optionWords.forEach(function (w, i) {
      options.push(w[answerField]);
      if (w.id === word.id) answerIndex = i;
    });

    return {
      id: word.id,
      type: type,
      prompt: word[promptField],
      phonetic: isEn2Cn ? word.phonetic : '',
      pos: isEn2Cn ? word.pos : '',
      hint: isEn2Cn ? '选出正确的中文释义' : '选出正确的英文单词',
      options: options,
      answerIndex: answerIndex,
      answerText: word[answerField],
      word: word
    };
  }

  function makeSpellQuestion(word) {
    var hintChars = [];
    for (var i = 0; i < word.word.length; i++) {
      hintChars.push(i === 0 ? word.word[0] : '_');
    }
    return {
      id: word.id,
      type: 'spell',
      prompt: word.meaning,
      phonetic: word.phonetic,
      pos: word.pos,
      hint: '根据释义拼出单词，首字母已给出',
      hintPattern: hintChars.join(' '),
      letterCount: word.word.length,
      options: [],
      answerIndex: -1,
      answerText: word.word,
      word: word
    };
  }

  function buildQuiz(options) {
    var count = options.count || 10;
    var mode = options.mode || 'mixed';
    var restrictIds = options.restrictIds || null;

    var picked = pickWords(count, restrictIds);
    return picked.map(function (word) {
      var type = mode;
      if (mode === 'mixed') {
        var roll = Math.random();
        if (roll < 0.4) type = 'en2cn';
        else if (roll < 0.75) type = 'cn2en';
        else type = 'spell';
      }
      return type === 'spell' ? makeSpellQuestion(word) : makeChoiceQuestion(word, type);
    });
  }

  function checkSpell(input, answer) {
    if (typeof input !== 'string') return false;
    return input.trim().toLowerCase() === String(answer).toLowerCase();
  }

  global.Core = {
    MAX_LEVEL: MAX_LEVEL,
    MASTERED_LEVEL: MASTERED_LEVEL,
    recordAnswer: recordAnswer,
    loadProgress: loadProgress,
    loadStats: loadStats,
    loadWrongList: loadWrongList,
    removeWrong: removeWrong,
    loadOverview: loadOverview,
    loadDistribution: loadDistribution,
    resetAll: resetAll,
    pickWords: pickWords,
    buildQuiz: buildQuiz,
    checkSpell: checkSpell
  };
})(window);
