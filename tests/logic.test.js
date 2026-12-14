/**
 * 逻辑自测脚本（Node 环境，非小程序运行时）
 *
 * 作用：在不打开微信开发者工具的情况下，验证 utils 层的核心逻辑。
 * 运行：node tests/logic.test.js
 */

// ---- 模拟小程序全局对象 ----
var storage = {};
global.wx = {
  getStorageSync: function (key) {
    return storage[key] === undefined ? '' : storage[key];
  },
  setStorageSync: function (key, value) {
    storage[key] = JSON.parse(JSON.stringify(value));
  },
  removeStorageSync: function (key) {
    delete storage[key];
  }
};

var path = require('path');
var utilsDir = path.join(__dirname, '..', 'utils');
var words = require(path.join(utilsDir, 'words.js'));
var store = require(path.join(utilsDir, 'store.js'));
var quiz = require(path.join(utilsDir, 'quiz.js'));

var passed = 0;
var failed = 0;

function check(name, condition, detail) {
  if (condition) {
    passed += 1;
    console.log('  PASS  ' + name);
  } else {
    failed += 1;
    console.log('  FAIL  ' + name + (detail ? '  → ' + detail : ''));
  }
}

console.log('\n[1] 词库完整性');
check('词条数 >= 80', words.count() >= 80, '实际 ' + words.count());
var missing = words.WORDS.filter(function (w) {
  return !w.word || !w.meaning || !w.phonetic || !w.pos || !w.example;
});
check('所有词条字段齐全', missing.length === 0, '缺字段 ' + missing.length + ' 条');
var ids = words.WORDS.map(function (w) { return w.id; });
check('id 无重复', new Set(ids).size === ids.length);
check('findById 可用', words.findById(1) !== null && words.findById(99999) === null);

console.log('\n[2] 出题引擎');
var q10 = quiz.buildQuiz({ count: 10, mode: 'mixed' });
check('混合模式生成 10 题', q10.length === 10, '实际 ' + q10.length);
check('题目 id 不重复', new Set(q10.map(function (q) { return q.id; })).size === q10.length);

var choiceQs = q10.filter(function (q) { return q.type !== 'spell'; });
var allChoiceValid = choiceQs.every(function (q) {
  return q.options.length === 4 &&
    q.answerIndex >= 0 && q.answerIndex < 4 &&
    q.options[q.answerIndex] === q.answerText;
});
check('选择题均为 4 选项且答案索引正确', allChoiceValid);

var spellQs = q10.filter(function (q) { return q.type === 'spell'; });
var spellValid = spellQs.every(function (q) {
  return q.hintPattern.split(' ').length === q.letterCount &&
    q.hintPattern.charAt(0) === q.answerText.charAt(0);
});
check('拼写题提示长度与首字母正确', spellValid);

check('拼写判定忽略大小写', quiz.checkSpell('  ABANDON ', 'abandon') === true);
check('拼写判定拒绝错误答案', quiz.checkSpell('abandan', 'abandon') === false);

var e2c = quiz.buildQuiz({ count: 5, mode: 'en2cn' });
check('单模式出题全部为 en2cn', e2c.every(function (q) { return q.type === 'en2cn'; }));

console.log('\n[3] 存储与掌握度');
var r1 = store.recordAnswer(1, true);
check('答对后 level = 1', r1.data.level === 1, '实际 ' + r1.data.level);
store.recordAnswer(1, true);
var r3 = store.recordAnswer(1, true);
check('连续答对 level 递增到 3', r3.data.level === 3, '实际 ' + r3.data.level);
var r4 = store.recordAnswer(1, false);
check('答错后 level 回落到 2', r4.data.level === 2, '实际 ' + r4.data.level);

var wrongList = store.loadWrongList();
check('答错词进入错词本', wrongList.data.length === 1 && wrongList.data[0].id === 1);

// 连对四次升到掌握
store.recordAnswer(2, true);
store.recordAnswer(2, true);
store.recordAnswer(2, true);
store.recordAnswer(2, true);
var progress = store.loadProgress().data;
check('level 达到 4 视为已掌握', progress['2'].level === 4);
check('已掌握的词不在错词本', store.loadWrongList().data.every(function (i) { return i.id !== 2; }));

// level 上限
for (var i = 0; i < 10; i++) {
  store.recordAnswer(3, true);
}
check('level 不超过上限 5', store.loadProgress().data['3'].level === 5);

console.log('\n[4] 统计与概览');
// 作答序列：word1 对3错1，word2 对4，word3 对10 → 共 18 次、对 17 次
// 末尾连续 10 次答对接在 word2 的 4 次之后，故连对为 14
var stats = store.loadStats().data;
check('累计答题数正确', stats.answered === 18, '实际 ' + stats.answered);
check('正确数正确', stats.correct === 17, '实际 ' + stats.correct);
check('连对累计正确', stats.streak === 14, '实际 ' + stats.streak);

var ov = store.loadOverview(words.count()).data;
check('概览 totalWords 正确', ov.totalWords === words.count());
check('概览 mastered 统计正确', ov.mastered === 2, '实际 ' + ov.mastered);
check('概览 accuracy 在 0-100 之间', ov.accuracy >= 0 && ov.accuracy <= 100, '实际 ' + ov.accuracy);
check('概览 wrongCount 与错词本一致', ov.wrongCount === store.loadWrongList().data.length);

console.log('\n[5] 错词移除与重置');
var removed = store.removeWrong(1);
check('移除错词成功', removed.error === null);
check('移除后不在错词本', store.loadWrongList().data.every(function (i) { return i.id !== 1; }));

var reset = store.resetAll();
check('重置成功', reset.error === null);
check('重置后进度为空', Object.keys(store.loadProgress().data).length === 0);
check('重置后统计归零', store.loadStats().data.answered === 0);

console.log('\n[6] 错词模式出题');
store.recordAnswer(5, false);
store.recordAnswer(6, false);
store.recordAnswer(7, false);
var wrongIds = store.loadWrongList().data.map(function (i) { return i.id; });
var wrongQuiz = quiz.buildQuiz({ count: 10, mode: 'mixed', restrictIds: wrongIds });
check('错词模式题数不超过错词数', wrongQuiz.length <= wrongIds.length, '题数 ' + wrongQuiz.length);
check('错词模式只出错词', wrongQuiz.every(function (q) { return wrongIds.indexOf(q.id) !== -1; }));

console.log('\n================================');
console.log('通过 ' + passed + ' 项，失败 ' + failed + ' 项');
process.exit(failed > 0 ? 1 : 0);
