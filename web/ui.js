/**
 * 四级单词闯关 · 网页版界面逻辑
 *
 * 单页应用，四个视图：home / quiz / wrong / stats。
 * 状态机与小程序 quiz 页一致：
 *   answering → feedback（答完一题）→ answering（下一题）→ finished
 */

(function () {
  'use strict';

  var Core = window.Core;
  var view = document.getElementById('view');
  var navTitle = document.getElementById('navTitle');
  var navBack = document.getElementById('navBack');
  var tabbar = document.getElementById('tabbar');

  var state = {
    route: 'home',
    quiz: null
  };

  // ---------------------------------------------------------------- 工具
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function greeting() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return '早上好';
    if (h >= 11 && h < 14) return '中午好';
    if (h >= 14 && h < 18) return '下午好';
    if (h >= 18 && h < 23) return '晚上好';
    return '夜深了';
  }

  function dateText() {
    var d = new Date();
    var w = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + w[d.getDay()];
  }

  // ---------------------------------------------------------------- 路由
  function go(route, opts) {
    state.route = route;
    if (route === 'home') {
      navTitle.textContent = '四级单词闯关';
      navBack.style.display = 'none';
      tabbar.classList.remove('hidden');
      setActiveTab('home');
    } else if (route === 'wrong') {
      navTitle.textContent = '错词本';
      navBack.style.display = 'none';
      tabbar.classList.remove('hidden');
      setActiveTab('wrong');
    } else if (route === 'stats') {
      navTitle.textContent = '学习统计';
      navBack.style.display = 'none';
      tabbar.classList.remove('hidden');
      setActiveTab('stats');
    } else if (route === 'quiz') {
      navTitle.textContent = '闯关答题';
      navBack.style.display = 'block';
      tabbar.classList.add('hidden');
    }
    render();
    view.scrollTop = 0;
  }

  function setActiveTab(name) {
    Array.prototype.forEach.call(tabbar.querySelectorAll('.tab'), function (el) {
      el.classList.toggle('active', el.dataset.tab === name);
    });
  }

  function render() {
    if (state.route === 'home') view.innerHTML = renderHome();
    else if (state.route === 'wrong') view.innerHTML = renderWrong();
    else if (state.route === 'stats') view.innerHTML = renderStats();
    else if (state.route === 'quiz') {
      view.innerHTML = renderQuiz();
      var input = view.querySelector('#spellInput');
      if (input) input.focus();
    }
  }

  // ---------------------------------------------------------------- 首页
  function renderHome() {
    var ov = Core.loadOverview();
    var tip = '词库共 ' + ov.totalWords + ' 词';
    if (ov.answered === 0) tip = '第一次来？从「英译中」开始最轻松';
    else if (ov.streak >= 3) tip = '连续答对 ' + ov.streak + ' 题，状态正好';
    else if (ov.wrongCount > 0) tip = '有 ' + ov.wrongCount + ' 个错词等你复习';

    var modes = [
      { key: 'en2cn', name: '英译中', desc: '看单词选释义', icon: 'A', accent: 'blue' },
      { key: 'cn2en', name: '中译英', desc: '看释义选单词', icon: '中', accent: 'purple' },
      { key: 'spell', name: '拼写挑战', desc: '动手拼出单词', icon: '⌨', accent: 'orange' },
      {
        key: 'wrong', name: '错词复习',
        desc: ov.wrongCount > 0 ? ov.wrongCount + ' 个待攻克' : '暂无错词',
        icon: '◎', accent: 'red', disabled: ov.wrongCount === 0
      }
    ];

    return `
    <div class="page">
      <div class="header">
        <div class="header-left">
          <span class="greeting">${greeting()}</span>
          <span class="date-text">${dateText()}</span>
        </div>
        ${ov.streak > 0 ? `<div class="streak-badge"><span class="streak-num">${ov.streak}</span><span class="streak-label">连对</span></div>` : ''}
      </div>

      <div class="today-card">
        <div class="today-top">
          <div>
            <span class="today-label">今日已练</span>
            <div class="today-num-row"><span class="today-num">${ov.todayAnswered}</span><span class="today-unit">题</span></div>
          </div>
          <div class="today-right">
            <span class="today-label">总正确率</span>
            <div class="today-num-row"><span class="today-num accent">${ov.accuracy}</span><span class="today-unit">%</span></div>
          </div>
        </div>
        <div class="today-progress">
          <div class="progress-head">
            <span class="text-3">词库掌握进度</span>
            <span class="text-3">${ov.mastered} / ${ov.totalWords}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${ov.progressPercent}%"></div></div>
        </div>
        <div class="tip-row"><span class="tip-text">${esc(tip)}</span></div>
      </div>

      <div class="btn btn-primary main-btn" data-action="start" data-mode="mixed">开始闯关 · 10 题</div>

      <div class="section-head">
        <span class="section-title">选个模式</span>
        <span class="section-sub">换着花样记，不容易腻</span>
      </div>

      <div class="mode-grid">
        ${modes.map(function (m) {
          return `<div class="mode-item ${m.disabled ? 'mode-disabled' : ''}" data-action="start" data-mode="${m.key}" data-disabled="${m.disabled ? 1 : 0}">
            <div class="mode-icon mode-${m.accent}">${m.icon}</div>
            <span class="mode-name">${m.name}</span>
            <span class="mode-desc">${esc(m.desc)}</span>
          </div>`;
        }).join('')}
      </div>

      <div class="stat-row">
        <div class="stat-cell"><span class="stat-value">${ov.mastered}</span><span class="stat-label">已掌握</span></div>
        <div class="stat-divider"></div>
        <div class="stat-cell"><span class="stat-value danger">${ov.wrongCount}</span><span class="stat-label">错词</span></div>
        <div class="stat-divider"></div>
        <div class="stat-cell"><span class="stat-value">${ov.answered}</span><span class="stat-label">累计答题</span></div>
      </div>
    </div>`;
  }

  // ---------------------------------------------------------------- 答题
  function startQuiz(mode) {
    var restrictIds = null;
    var count = 10;

    if (mode === 'wrong') {
      var wrong = Core.loadWrongList();
      if (wrong.length === 0) {
        alert('暂无待复习的错词，先去闯一轮吧');
        return;
      }
      restrictIds = wrong.map(function (w) { return w.id; });
      count = Math.min(10, restrictIds.length);
    }

    var questions = Core.buildQuiz({
      count: count,
      mode: mode === 'wrong' ? 'mixed' : mode,
      restrictIds: restrictIds
    });

    if (questions.length === 0) {
      alert('暂时无法出题');
      return;
    }

    state.quiz = {
      mode: mode,
      questions: questions,
      index: 0,
      answered: false,
      selectedIndex: -1,
      inputText: '',
      isCorrect: false,
      correctCount: 0,
      wrongCount: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      startTime: Date.now(),
      wrongWords: [],
      finished: false
    };
    go('quiz');
  }

  function optionStates(q, selected, answered) {
    return q.options.map(function (_, i) {
      if (!answered) return i === selected ? 'selected' : 'normal';
      if (i === q.answerIndex) return 'correct';
      if (i === selected) return 'wrong';
      return 'dim';
    });
  }

  function renderQuiz() {
    var s = state.quiz;
    if (!s) return '<div class="page"><div class="state-box"><span class="state-title">请先选择模式</span></div></div>';

    if (s.finished) return renderResult();

    var q = s.questions[s.index];
    var total = s.questions.length;
    var percent = Math.round((s.index / total) * 100);

    var topBar = `
      <div class="quiz-top">
        <div class="quit-btn" data-action="quit">✕</div>
        <div class="quiz-progress">
          <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
          <span class="quiz-count">${s.index + 1} / ${total}</span>
        </div>
        <div class="score-chip"><span class="score-num">${s.score}</span><span class="score-unit">分</span></div>
      </div>`;

    var questionHtml = '';

    if (q.type === 'spell') {
      questionHtml = `
        <div class="question-card">
          <span class="q-hint">${esc(q.hint)}</span>
          <span class="q-prompt q-prompt-cn">${esc(q.prompt)}</span>
          <div class="q-meta">
            <span class="q-phonetic">${esc(q.phonetic)}</span>
            <span class="tag tag-gray">${esc(q.pos)}</span>
            <span class="tag tag-blue">${q.letterCount} 字母</span>
          </div>
          <span class="q-pattern mono">${esc(q.hintPattern)}</span>
          <input class="spell-input mono" id="spellInput" placeholder="输入完整单词"
                 value="${esc(s.inputText)}" ${s.answered ? 'disabled' : ''} autocomplete="off" autocapitalize="off" spellcheck="false">
          <div class="btn btn-primary spell-btn ${s.answered ? 'btn-disabled' : ''}" data-action="submit-spell">提交答案</div>
        </div>`;
    } else {
      var states = optionStates(q, s.selectedIndex, s.answered);
      questionHtml = `
        <div class="question-card">
          <span class="q-hint">${esc(q.hint)}</span>
          <span class="q-prompt">${esc(q.prompt)}</span>
          ${q.phonetic ? `<div class="q-meta"><span class="q-phonetic">${esc(q.phonetic)}</span><span class="tag tag-gray">${esc(q.pos)}</span></div>` : ''}
          <div class="options">
            ${q.options.map(function (opt, i) {
              var mark = '';
              if (s.answered && states[i] === 'correct') mark = '<span class="opt-mark">✓</span>';
              if (s.answered && states[i] === 'wrong') mark = '<span class="opt-mark">✕</span>';
              return `<div class="option opt-${states[i]}" data-action="pick" data-index="${i}">
                <span class="opt-label">${i + 1}</span>
                <span class="opt-text">${esc(opt)}</span>
                ${mark}
              </div>`;
            }).join('')}
          </div>
        </div>`;
    }

    var feedback = '';
    if (s.answered) {
      feedback = `
        <div class="feedback ${s.isCorrect ? 'fb-correct' : 'fb-wrong'}">
          <div class="fb-head">
            <span class="fb-icon">${s.isCorrect ? '✓' : '✕'}</span>
            <span class="fb-title">${s.isCorrect ? '答对了' : '答错了'}</span>
            ${s.isCorrect && s.combo >= 3 ? `<span class="fb-combo">连对 ${s.combo}</span>` : ''}
          </div>
          ${!s.isCorrect ? `<div class="fb-answer"><span class="fb-answer-label">正确答案</span><span class="fb-answer-text">${esc(q.answerText)}</span></div>` : ''}
          <div class="fb-example">
            <span class="fb-ex-en">${esc(q.word.example)}</span>
            <span class="fb-ex-cn">${esc(q.word.exampleCn)}</span>
          </div>
          <div class="btn btn-primary next-btn" data-action="next">${s.index + 1 >= total ? '查看结果' : '下一题'}</div>
        </div>`;
    }

    return `<div class="page quiz-page">${topBar}${questionHtml}${feedback}</div>`;
  }

  function settle(isCorrect) {
    var s = state.quiz;
    var q = s.questions[s.index];

    if (isCorrect) {
      s.correctCount += 1;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      s.score += 10;
      if (s.combo >= 3) s.score += 5;
    } else {
      s.wrongCount += 1;
      s.combo = 0;
      s.wrongWords.push({ word: q.word.word, phonetic: q.word.phonetic, meaning: q.word.meaning });
    }

    Core.recordAnswer(q.id, isCorrect);
    s.answered = true;
    s.isCorrect = isCorrect;
    render();
  }

  function renderResult() {
    var s = state.quiz;
    var total = s.questions.length;
    var accuracy = total ? Math.round((s.correctCount / total) * 100) : 0;
    var secs = Math.round((Date.now() - s.startTime) / 1000);
    var elapsed = secs >= 60 ? Math.floor(secs / 60) + ' 分 ' + (secs % 60) + ' 秒' : secs + ' 秒';

    var grade = '继续加油';
    if (accuracy >= 90) grade = '状态极佳';
    else if (accuracy >= 70) grade = '表现不错';
    else if (accuracy >= 50) grade = '还需巩固';

    var modeName = { mixed: '混合闯关', en2cn: '英译中', cn2en: '中译英', spell: '拼写挑战', wrong: '错词复习' }[s.mode] || '混合闯关';

    return `
    <div class="page">
      <div class="result-card">
        <span class="result-grade">${grade}</span>
        <div class="result-score-row"><span class="result-score">${s.score}</span><span class="result-score-unit">分</span></div>
        <span class="result-mode">${modeName} · 用时 ${elapsed}</span>
        <div class="result-stats">
          <div class="rs-cell"><span class="rs-value">${s.correctCount}/${total}</span><span class="rs-label">答对</span></div>
          <div class="rs-divider"></div>
          <div class="rs-cell"><span class="rs-value">${accuracy}%</span><span class="rs-label">正确率</span></div>
          <div class="rs-divider"></div>
          <div class="rs-cell"><span class="rs-value">${s.maxCombo}</span><span class="rs-label">最高连对</span></div>
        </div>
      </div>

      ${s.wrongWords.length > 0 ? `
      <div class="card wrong-summary">
        <div class="ws-head"><span class="title-md">本轮错词</span><span class="text-3">已加入错词本</span></div>
        ${s.wrongWords.map(function (w) {
          return `<div class="ws-item">
            <div class="ws-left"><span class="ws-word">${esc(w.word)}</span><span class="ws-phonetic">${esc(w.phonetic)}</span></div>
            <span class="ws-meaning">${esc(w.meaning)}</span>
          </div>`;
        }).join('')}
      </div>` : `
      <div class="card perfect-card"><span class="perfect-emoji">🌟</span><span class="perfect-text">全对，本轮没有错词</span></div>`}

      <div class="btn btn-primary result-btn" data-action="restart">再来一轮</div>
      <div class="btn btn-ghost result-btn" data-action="home">返回首页</div>
    </div>`;
  }

  // ---------------------------------------------------------------- 错词本
  function renderWrong() {
    var list = Core.loadWrongList();

    if (list.length === 0) {
      return `<div class="page">
        <div class="state-box">
          <span class="state-emoji">🌱</span>
          <span class="state-title">错词本是空的</span>
          <span class="state-desc">答错的单词会自动收进这里</span>
          <div class="btn btn-ghost state-btn" data-action="go-home">去闯关</div>
        </div>
      </div>`;
    }

    var items = list.map(function (item) {
      var w = window.findById(item.id);
      if (!w) return '';
      return `
      <div class="wrong-card">
        <div class="wc-main">
          <div class="wc-left">
            <span class="wc-word">${esc(w.word)}</span>
            <div class="wc-meta"><span class="wc-phonetic">${esc(w.phonetic)}</span><span class="tag tag-gray">${esc(w.pos)}</span></div>
            <span class="wc-meaning">${esc(w.meaning)}</span>
          </div>
          <div class="wc-right">
            <div class="wc-badge"><span class="wc-badge-num">${item.wrong}</span><span class="wc-badge-label">错次</span></div>
            <span class="wc-level">掌握 ${item.level}/5</span>
          </div>
        </div>
        <div class="wc-actions">
          <div class="wc-level-bar"><div class="wc-level-fill" style="width:${item.level * 20}%"></div></div>
          <div class="wc-remove" data-action="remove-wrong" data-id="${item.id}" data-word="${esc(w.word)}">已掌握</div>
        </div>
      </div>`;
    }).join('');

    return `
    <div class="page">
      <div class="head">
        <div class="head-left"><span class="head-num">${list.length}</span><span class="head-label">个待攻克</span></div>
        <div class="btn btn-primary review-btn" data-action="review-wrong">专项复习</div>
      </div>
      <div class="hint-row"><span class="hint-text">按错误次数排序，答对次数达到 4 次后自动移出</span></div>
      ${items}
    </div>`;
  }

  // ---------------------------------------------------------------- 统计
  function renderStats() {
    var ov = Core.loadOverview();
    var dist = Core.loadDistribution();
    var todayAcc = ov.todayAnswered > 0 ? Math.round((ov.todayCorrect / ov.todayAnswered) * 100) : 0;

    return `
    <div class="page">
      <div class="overview-card">
        <span class="ov-title">累计学习</span>
        <div class="ov-main">
          <div class="ov-cell"><span class="ov-value">${ov.answered}</span><span class="ov-label">答题总数</span></div>
          <div class="ov-divider"></div>
          <div class="ov-cell"><span class="ov-value">${ov.accuracy}%</span><span class="ov-label">总正确率</span></div>
          <div class="ov-divider"></div>
          <div class="ov-cell"><span class="ov-value">${ov.bestStreak}</span><span class="ov-label">最高连对</span></div>
        </div>
        <div class="ov-progress">
          <div class="progress-head">
            <span class="ov-progress-label">已掌握 ${ov.mastered} / ${ov.totalWords}</span>
            <span class="ov-progress-label">${ov.progressPercent}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${ov.progressPercent}%"></div></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><span class="title-md">今日</span><span class="text-3">每天 10 题，一个月就是 300 题</span></div>
        <div class="st-row">
          <div class="st-cell"><span class="st-num">${ov.todayAnswered}</span><span class="st-label">已练题数</span></div>
          <div class="st-cell"><span class="st-num">${ov.todayCorrect}</span><span class="st-label">答对</span></div>
          <div class="st-cell"><span class="st-num accent">${todayAcc}%</span><span class="st-label">今日正确率</span></div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><span class="title-md">掌握度分布</span><span class="text-3">共 ${ov.totalWords} 词</span></div>
        ${dist.map(function (d) {
          return `<div class="dist-row">
            <span class="dist-label">${d.label}</span>
            <div class="dist-bar"><div class="dist-fill dist-lv-${d.level}" style="width:${d.percent}%"></div></div>
            <span class="dist-count">${d.count}</span>
          </div>`;
        }).join('')}
      </div>

      <div class="card link-card" data-action="go-wrong">
        <div class="link-left"><span class="link-title">错词待复习</span><span class="link-desc">答错的词会自动进入错词本</span></div>
        <span class="link-num">${ov.wrongCount}</span>
      </div>

      <div class="btn btn-ghost reset-btn" data-action="reset">清空学习记录</div>
      <span class="reset-tip">清空后掌握度、错词与统计都会归零</span>
    </div>`;
  }

  // ---------------------------------------------------------------- 事件
  tabbar.addEventListener('click', function (e) {
    var tab = e.target.closest('.tab');
    if (!tab) return;
    go(tab.dataset.tab);
  });

  navBack.addEventListener('click', function () {
    if (state.route === 'quiz') {
      if (state.quiz && !state.quiz.finished && confirm('退出本轮？已答题目已保存，未答部分不会记录。')) {
        go('home');
      } else if (state.quiz && state.quiz.finished) {
        go('home');
      }
    }
  });

  view.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.dataset.action;

    if (action === 'start') {
      if (el.dataset.disabled === '1') {
        alert('暂无错词，先去闯关吧');
        return;
      }
      startQuiz(el.dataset.mode);
    } else if (action === 'pick') {
      var s = state.quiz;
      if (!s || s.answered) return;
      var idx = Number(el.dataset.index);
      var q = s.questions[s.index];
      s.selectedIndex = idx;
      settle(idx === q.answerIndex);
    } else if (action === 'submit-spell') {
      var s2 = state.quiz;
      if (!s2 || s2.answered) return;
      var val = (s2.inputText || '').trim();
      if (!val) { alert('先输入单词'); return; }
      var q2 = s2.questions[s2.index];
      settle(Core.checkSpell(val, q2.answerText));
    } else if (action === 'next') {
      var s3 = state.quiz;
      s3.index += 1;
      if (s3.index >= s3.questions.length) {
        s3.finished = true;
      } else {
        s3.answered = false;
        s3.selectedIndex = -1;
        s3.inputText = '';
        s3.isCorrect = false;
      }
      render();
      view.scrollTop = 0;
      var inp = view.querySelector('#spellInput');
      if (inp) inp.focus();
    } else if (action === 'restart') {
      startQuiz(state.quiz.mode);
    } else if (action === 'home' || action === 'go-home') {
      go('home');
    } else if (action === 'quit') {
      if (confirm('退出本轮？已答题目已保存，未答部分不会记录。')) go('home');
    } else if (action === 'go-wrong') {
      go('wrong');
    } else if (action === 'review-wrong') {
      startQuiz('wrong');
    } else if (action === 'remove-wrong') {
      var id = Number(el.dataset.id);
      var word = el.dataset.word;
      if (confirm('把「' + word + '」标记为已掌握？')) {
        Core.removeWrong(id);
        render();
      }
    } else if (action === 'reset') {
      if (confirm('将删除全部掌握度、错词与统计数据，且无法恢复。确定继续？')) {
        Core.resetAll();
        render();
      }
    }
  });

  // 拼写输入：不重渲染，只记录值
  view.addEventListener('input', function (e) {
    if (e.target.id === 'spellInput') {
      if (state.quiz) state.quiz.inputText = e.target.value;
    }
  });

  view.addEventListener('keydown', function (e) {
    if (e.target.id === 'spellInput' && e.key === 'Enter') {
      e.preventDefault();
      var s = state.quiz;
      if (!s || s.answered) return;
      var val = (s.inputText || '').trim();
      if (!val) return;
      var q = s.questions[s.index];
      settle(Core.checkSpell(val, q.answerText));
    }
  });

  // 启动
  go('home');
})();
