/**
 * 出题引擎
 *
 * 职责：
 *   1. 按掌握度加权抽词（越不熟的词越容易被抽到）
 *   2. 生成三种题型：英译中、中译英、拼写
 *   3. 生成有区分度的干扰项
 *
 * 题型：
 *   en2cn  给出英文，四选一选中文释义
 *   cn2en  给出中文，四选一选英文单词
 *   spell  给出中文与首字母，手动拼写
 */

var wordLib = require('./words.js');
var store = require('./store.js');

var WORDS = wordLib.WORDS;

/** Fisher-Yates 洗牌，返回新数组 */
function shuffle(list) {
  var arr = list.slice();
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * 按掌握度加权抽词。
 * 权重 = (最大等级 - 当前等级) + 1，未学过的词权重最高。
 * @param {number} count 需要的数量
 * @param {Array<number>} restrictIds 限定在这些 id 内抽（错词复习时使用）
 * @returns {Array} 词条数组
 */
function pickWords(count, restrictIds) {
  var progressResult = store.loadProgress();
  var map = progressResult.data || {};

  var pool = [];
  for (var i = 0; i < WORDS.length; i++) {
    var w = WORDS[i];
    if (restrictIds && restrictIds.indexOf(w.id) === -1) {
      continue;
    }
    var entry = map[String(w.id)];
    var level = entry ? entry.level : 0;
    var weight = (store.MAX_LEVEL - level) + 1;
    // 错得多的词额外加权，最多再加 2
    if (entry && entry.wrong > 0) {
      weight += Math.min(2, entry.wrong);
    }
    for (var k = 0; k < weight; k++) {
      pool.push(w);
    }
  }

  if (pool.length === 0) {
    return [];
  }

  var picked = [];
  var usedIds = {};
  var shuffled = shuffle(pool);
  for (var m = 0; m < shuffled.length && picked.length < count; m++) {
    var candidate = shuffled[m];
    if (usedIds[candidate.id]) {
      continue;
    }
    usedIds[candidate.id] = true;
    picked.push(candidate);
  }
  return picked;
}

/**
 * 为指定单词生成 3 个干扰项。
 * 优先选同词性的词，让题目更有区分度；不够时用其他词补齐。
 */
function buildDistractors(target, field) {
  var samePos = [];
  var others = [];
  for (var i = 0; i < WORDS.length; i++) {
    var w = WORDS[i];
    if (w.id === target.id) {
      continue;
    }
    if (w[field] === target[field]) {
      continue;
    }
    if (w.pos === target.pos) {
      samePos.push(w);
    } else {
      others.push(w);
    }
  }

  var source = shuffle(samePos).concat(shuffle(others));
  var result = [];
  var seen = {};
  seen[target[field]] = true;
  for (var j = 0; j < source.length && result.length < 3; j++) {
    var text = source[j][field];
    if (seen[text]) {
      continue;
    }
    seen[text] = true;
    result.push(source[j]);
  }
  return result;
}

/** 生成一道选择题 */
function makeChoiceQuestion(word, type) {
  var isEn2Cn = type === 'en2cn';
  var answerField = isEn2Cn ? 'meaning' : 'word';
  var promptField = isEn2Cn ? 'word' : 'meaning';

  var distractors = buildDistractors(word, answerField);
  var optionWords = shuffle([word].concat(distractors));
  var options = [];
  var answerIndex = 0;

  for (var i = 0; i < optionWords.length; i++) {
    options.push(optionWords[i][answerField]);
    if (optionWords[i].id === word.id) {
      answerIndex = i;
    }
  }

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

/** 生成一道拼写题 */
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

/**
 * 生成一套题目。
 * @param {{count: number, mode: string, restrictIds: Array<number>|null}} options
 *   mode: 'en2cn' | 'cn2en' | 'spell' | 'mixed'
 * @returns {Array} 题目数组
 */
function buildQuiz(options) {
  var count = options.count || 10;
  var mode = options.mode || 'mixed';
  var restrictIds = options.restrictIds || null;

  var picked = pickWords(count, restrictIds);
  var questions = [];

  for (var i = 0; i < picked.length; i++) {
    var word = picked[i];
    var type = mode;
    if (mode === 'mixed') {
      // 混合模式：约 2/3 选择题、1/3 拼写题
      var roll = Math.random();
      if (roll < 0.4) {
        type = 'en2cn';
      } else if (roll < 0.75) {
        type = 'cn2en';
      } else {
        type = 'spell';
      }
    }
    if (type === 'spell') {
      questions.push(makeSpellQuestion(word));
    } else {
      questions.push(makeChoiceQuestion(word, type));
    }
  }
  return questions;
}

/** 判定拼写答案是否正确：忽略大小写与首尾空格 */
function checkSpell(input, answer) {
  if (typeof input !== 'string') {
    return false;
  }
  return input.trim().toLowerCase() === String(answer).toLowerCase();
}

module.exports = {
  shuffle: shuffle,
  pickWords: pickWords,
  buildQuiz: buildQuiz,
  checkSpell: checkSpell
};
