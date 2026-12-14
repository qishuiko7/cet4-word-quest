#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成截图用的 HTML 页面。

结构严格对应小程序 WXML（view -> div，text -> span，类名保持一致），
样式来自 build_css.py 转换出的 app.css，因此渲染结果即小程序的实际视觉效果。

用法：python preview/generate.py
"""

import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE, 'preview', 'pages')

TEMPLATE = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=375, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="../shell.css">
<link rel="stylesheet" href="../app.css">
<link rel="stylesheet" href="../page-{page_css}.css">
</head>
<body>
<div class="phone">
  <div class="statusbar">
    <span>16:28</span>
    <span class="sb-right">
      <span class="sb-bars"><i></i><i></i><i></i><i></i></span>
      <span class="sb-icon" style="font-size:11px;">WiFi</span>
      <span class="sb-battery"><i></i></span>
    </span>
  </div>
  <div class="navbar">
    {back}
    <span class="navbar-title">{nav_title}</span>
    <span class="navbar-capsule"><span>•••</span><span class="dot-sep"></span><span>◉</span></span>
  </div>
  <div class="viewport">
{body}
  </div>
{footer}
</div>
</body>
</html>
'''

TABBAR = '''  <div class="tabbar">
    <div class="tab-item {a}">学习</div>
    <div class="tab-item {b}">错词本</div>
    <div class="tab-item {c}">统计</div>
  </div>'''

HOME_INDICATOR = '  <div class="home-indicator on-bg"></div>'


def tabbar(active):
    return TABBAR.format(
        a='active' if active == 'home' else '',
        b='active' if active == 'wrong' else '',
        c='active' if active == 'stats' else '',
    )


# ---------------------------------------------------------------- 首页
HOME_BODY = '''
    <div class="page">
      <div class="header">
        <div class="header-left">
          <span class="greeting">下午好</span>
          <span class="date-text">12月14日 周一</span>
        </div>
        <div class="streak-badge">
          <span class="streak-num">5</span>
          <span class="streak-label">连对</span>
        </div>
      </div>

      <div class="today-card">
        <div class="today-top">
          <div>
            <span class="today-label">今日已练</span>
            <div class="today-num-row">
              <span class="today-num">26</span>
              <span class="today-unit">题</span>
            </div>
          </div>
          <div class="today-right">
            <span class="today-label">总正确率</span>
            <div class="today-num-row">
              <span class="today-num accent">84</span>
              <span class="today-unit">%</span>
            </div>
          </div>
        </div>
        <div class="today-progress">
          <div class="progress-head">
            <span class="text-3">词库掌握进度</span>
            <span class="text-3">37 / 100</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: 37%"></div>
          </div>
        </div>
        <div class="tip-row">
          <span class="tip-text">连续答对 5 题，状态正好</span>
        </div>
      </div>

      <div class="btn btn-primary main-btn">开始闯关 · 10 题</div>

      <div class="section-head">
        <span class="section-title">选个模式</span>
        <span class="section-sub">换着花样记，不容易腻</span>
      </div>

      <div class="mode-grid">
        <div class="mode-item">
          <div class="mode-icon mode-blue">A</div>
          <span class="mode-name">英译中</span>
          <span class="mode-desc">看单词选释义</span>
        </div>
        <div class="mode-item">
          <div class="mode-icon mode-purple">中</div>
          <span class="mode-name">中译英</span>
          <span class="mode-desc">看释义选单词</span>
        </div>
        <div class="mode-item">
          <div class="mode-icon mode-orange">⌨</div>
          <span class="mode-name">拼写挑战</span>
          <span class="mode-desc">动手拼出单词</span>
        </div>
        <div class="mode-item">
          <div class="mode-icon mode-red">◎</div>
          <span class="mode-name">错词复习</span>
          <span class="mode-desc">8 个待攻克</span>
        </div>
      </div>

      <div class="stat-row">
        <div class="stat-cell">
          <span class="stat-value">37</span>
          <span class="stat-label">已掌握</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-cell">
          <span class="stat-value danger">8</span>
          <span class="stat-label">错词</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-cell">
          <span class="stat-value">126</span>
          <span class="stat-label">累计答题</span>
        </div>
      </div>
    </div>
'''


# ---------------------------------------------------------------- 答题：英译中
def quiz_top(percent, count, score):
    return f'''
      <div class="quiz-top">
        <div class="quit-btn">✕</div>
        <div class="quiz-progress">
          <div class="progress-track">
            <div class="progress-fill" style="width: {percent}%"></div>
          </div>
          <span class="quiz-count">{count}</span>
        </div>
        <div class="score-chip">
          <span class="score-num">{score}</span>
          <span class="score-unit">分</span>
        </div>
      </div>
'''


QUIZ_EN2CN_BODY = quiz_top(30, '4 / 10', 30) + '''
      <div class="question-card">
        <span class="q-hint">选出正确的中文释义</span>
        <span class="q-prompt">abandon</span>
        <div class="q-meta">
          <span class="q-phonetic">/əˈbændən/</span>
          <span class="tag tag-gray">v.</span>
        </div>

        <div class="options">
          <div class="option opt-normal">
            <span class="opt-label">1</span>
            <span class="opt-text">放弃；抛弃</span>
          </div>
          <div class="option opt-normal">
            <span class="opt-label">2</span>
            <span class="opt-text">绝对的；完全的</span>
          </div>
          <div class="option opt-normal">
            <span class="opt-label">3</span>
            <span class="opt-text">吸收；吸引</span>
          </div>
          <div class="option opt-normal">
            <span class="opt-label">4</span>
            <span class="opt-text">适应；改编</span>
          </div>
        </div>
      </div>
'''


# ---------------------------------------------------------------- 答对反馈
QUIZ_CORRECT_BODY = quiz_top(30, '4 / 10', 40) + '''
      <div class="question-card">
        <span class="q-hint">选出正确的中文释义</span>
        <span class="q-prompt">abandon</span>
        <div class="q-meta">
          <span class="q-phonetic">/əˈbændən/</span>
          <span class="tag tag-gray">v.</span>
        </div>

        <div class="options">
          <div class="option opt-correct">
            <span class="opt-label">1</span>
            <span class="opt-text">放弃；抛弃</span>
            <span class="opt-mark">✓</span>
          </div>
          <div class="option opt-dim">
            <span class="opt-label">2</span>
            <span class="opt-text">绝对的；完全的</span>
          </div>
          <div class="option opt-dim">
            <span class="opt-label">3</span>
            <span class="opt-text">吸收；吸引</span>
          </div>
          <div class="option opt-dim">
            <span class="opt-label">4</span>
            <span class="opt-text">适应；改编</span>
          </div>
        </div>
      </div>

      <div class="feedback fb-correct">
        <div class="fb-head">
          <span class="fb-icon">✓</span>
          <span class="fb-title">答对了</span>
          <span class="fb-combo">连对 5</span>
        </div>
        <div class="fb-example">
          <span class="fb-ex-en">They had to abandon the plan.</span>
          <span class="fb-ex-cn">他们不得不放弃这个计划。</span>
        </div>
        <div class="btn btn-primary next-btn">下一题</div>
      </div>
'''


# ---------------------------------------------------------------- 答错反馈
QUIZ_WRONG_BODY = quiz_top(30, '4 / 10', 30) + '''
      <div class="question-card">
        <span class="q-hint">选出正确的中文释义</span>
        <span class="q-prompt">ambiguous</span>
        <div class="q-meta">
          <span class="q-phonetic">/æmˈbɪɡjuəs/</span>
          <span class="tag tag-gray">adj.</span>
        </div>

        <div class="options">
          <div class="option opt-correct">
            <span class="opt-label">1</span>
            <span class="opt-text">模棱两可的</span>
            <span class="opt-mark">✓</span>
          </div>
          <div class="option opt-dim">
            <span class="opt-label">2</span>
            <span class="opt-text">显而易见的</span>
          </div>
          <div class="option opt-wrong">
            <span class="opt-label">3</span>
            <span class="opt-text">慷慨的；大方的</span>
            <span class="opt-mark">✕</span>
          </div>
          <div class="option opt-dim">
            <span class="opt-label">4</span>
            <span class="opt-text">临时的；暂时的</span>
          </div>
        </div>
      </div>

      <div class="feedback fb-wrong">
        <div class="fb-head">
          <span class="fb-icon">✕</span>
          <span class="fb-title">答错了</span>
        </div>
        <div class="fb-answer">
          <span class="fb-answer-label">正确答案</span>
          <span class="fb-answer-text">模棱两可的</span>
        </div>
        <div class="fb-example">
          <span class="fb-ex-en">His answer was ambiguous.</span>
          <span class="fb-ex-cn">他的回答模棱两可。</span>
        </div>
        <div class="btn btn-primary next-btn">下一题</div>
      </div>
'''


# ---------------------------------------------------------------- 拼写题
QUIZ_SPELL_BODY = quiz_top(60, '7 / 10', 60) + '''
      <div class="question-card">
        <span class="q-hint">根据释义拼出单词，首字母已给出</span>
        <span class="q-prompt q-prompt-cn">至关重要的；关键性的</span>
        <div class="q-meta">
          <span class="q-phonetic">/ˈkruːʃl/</span>
          <span class="tag tag-gray">adj.</span>
          <span class="tag tag-blue">7 字母</span>
        </div>
        <span class="q-pattern mono">c _ _ _ _ _ _</span>
        <input class="spell-input mono" placeholder="输入完整单词" value="cru">
        <div class="btn btn-primary spell-btn">提交答案</div>
      </div>
'''


# ---------------------------------------------------------------- 结算
QUIZ_RESULT_BODY = quiz_top(100, '10 / 10', 90) + '''
      <div class="result-card">
        <span class="result-grade">状态极佳</span>
        <div class="result-score-row">
          <span class="result-score">90</span>
          <span class="result-score-unit">分</span>
        </div>
        <span class="result-mode">混合闯关 · 用时 2 分 14 秒</span>

        <div class="result-stats">
          <div class="rs-cell">
            <span class="rs-value">9/10</span>
            <span class="rs-label">答对</span>
          </div>
          <div class="rs-divider"></div>
          <div class="rs-cell">
            <span class="rs-value">90%</span>
            <span class="rs-label">正确率</span>
          </div>
          <div class="rs-divider"></div>
          <div class="rs-cell">
            <span class="rs-value">6</span>
            <span class="rs-label">最高连对</span>
          </div>
        </div>
      </div>

      <div class="card wrong-summary">
        <div class="ws-head">
          <span class="title-md">本轮错词</span>
          <span class="text-3">已加入错词本</span>
        </div>
        <div class="ws-item">
          <div class="ws-left">
            <span class="ws-word">crucial</span>
            <span class="ws-phonetic">/ˈkruːʃl/</span>
          </div>
          <span class="ws-meaning">至关重要的；关键性的</span>
        </div>
      </div>

      <div class="btn btn-primary result-btn">再来一轮</div>
      <div class="btn btn-ghost result-btn">返回首页</div>
'''


# ---------------------------------------------------------------- 错词本
WRONG_ITEMS = [
    ('abandon', '/əˈbændən/', 'v.', '放弃；抛弃', 3, '1/5', 20),
    ('ambiguous', '/æmˈbɪɡjuəs/', 'adj.', '模棱两可的', 2, '2/5', 40),
    ('crucial', '/ˈkruːʃl/', 'adj.', '至关重要的；关键性的', 2, '3/5', 60),
    ('anticipate', '/ænˈtɪsɪpeɪt/', 'v.', '预期；预料', 1, '2/5', 40),
    ('burden', '/ˈbɜːrdn/', 'n./v.', '负担；使负重', 1, '3/5', 60),
]


def wrong_body():
    cards = []
    for word, ph, pos, meaning, wrong, level, pct in WRONG_ITEMS:
        cards.append(f'''
        <div class="wrong-card">
          <div class="wc-main">
            <div class="wc-left">
              <span class="wc-word">{word}</span>
              <div class="wc-meta">
                <span class="wc-phonetic">{ph}</span>
                <span class="tag tag-gray">{pos}</span>
              </div>
              <span class="wc-meaning">{meaning}</span>
            </div>
            <div class="wc-right">
              <div class="wc-badge">
                <span class="wc-badge-num">{wrong}</span>
                <span class="wc-badge-label">错次</span>
              </div>
              <span class="wc-level">掌握 {level}</span>
            </div>
          </div>
          <div class="wc-actions">
            <div class="wc-level-bar">
              <div class="wc-level-fill" style="width: {pct}%"></div>
            </div>
            <div class="wc-remove">已掌握</div>
          </div>
        </div>''')

    return f'''
    <div class="page">
      <div class="head">
        <div class="head-left">
          <span class="head-num">8</span>
          <span class="head-label">个待攻克</span>
        </div>
        <div class="btn btn-primary review-btn">专项复习</div>
      </div>

      <div class="hint-row">
        <span class="hint-text">按错误次数排序，答对次数达到 4 次后自动移出</span>
      </div>
{''.join(cards)}
    </div>
'''


# ---------------------------------------------------------------- 统计
DIST = [
    ('未学', 63, 63, 0),
    ('初识', 12, 12, 1),
    ('熟悉', 9, 9, 2),
    ('巩固', 8, 8, 3),
    ('掌握', 5, 5, 4),
    ('精通', 3, 3, 5),
]


def stats_body():
    rows = []
    for label, count, pct, lv in DIST:
        rows.append(f'''
        <div class="dist-row">
          <span class="dist-label">{label}</span>
          <div class="dist-bar">
            <div class="dist-fill dist-lv-{lv}" style="width: {pct}%"></div>
          </div>
          <span class="dist-count">{count}</span>
        </div>''')

    return f'''
    <div class="page">
      <div class="overview-card">
        <span class="ov-title">累计学习</span>
        <div class="ov-main">
          <div class="ov-cell">
            <span class="ov-value">126</span>
            <span class="ov-label">答题总数</span>
          </div>
          <div class="ov-divider"></div>
          <div class="ov-cell">
            <span class="ov-value">84%</span>
            <span class="ov-label">总正确率</span>
          </div>
          <div class="ov-divider"></div>
          <div class="ov-cell">
            <span class="ov-value">9</span>
            <span class="ov-label">最高连对</span>
          </div>
        </div>
        <div class="ov-progress">
          <div class="progress-head">
            <span class="ov-progress-label">已掌握 37 / 100</span>
            <span class="ov-progress-label">37%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: 37%"></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="title-md">今日</span>
          <span class="text-3">每天 10 题，一个月就是 300 题</span>
        </div>
        <div class="today-row">
          <div class="today-cell">
            <span class="today-num">26</span>
            <span class="today-label">已练题数</span>
          </div>
          <div class="today-cell">
            <span class="today-num">22</span>
            <span class="today-label">答对</span>
          </div>
          <div class="today-cell">
            <span class="today-num accent">85%</span>
            <span class="today-label">今日正确率</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="title-md">掌握度分布</span>
          <span class="text-3">共 100 词</span>
        </div>
{''.join(rows)}
      </div>

      <div class="card link-card">
        <div class="link-left">
          <span class="link-title">错词待复习</span>
          <span class="link-desc">答错的词会自动进入错词本</span>
        </div>
        <span class="link-num">8</span>
      </div>

      <div class="btn btn-ghost reset-btn">清空学习记录</div>
      <span class="reset-tip">清空后掌握度、错词与统计都会归零</span>
    </div>
'''


PAGES = [
    # (文件名, 页面标题, 导航标题, 是否有返回, body, footer, 对应页面样式)
    ('01-home.html', '首页', '四级单词闯关', False, HOME_BODY, tabbar('home'), 'index'),
    ('02-quiz-en2cn.html', '答题-英译中', '闯关答题', True, QUIZ_EN2CN_BODY, HOME_INDICATOR, 'quiz'),
    ('03-quiz-correct.html', '答题-答对', '闯关答题', True, QUIZ_CORRECT_BODY, HOME_INDICATOR, 'quiz'),
    ('04-quiz-wrong.html', '答题-答错', '闯关答题', True, QUIZ_WRONG_BODY, HOME_INDICATOR, 'quiz'),
    ('05-quiz-spell.html', '答题-拼写', '闯关答题', True, QUIZ_SPELL_BODY, HOME_INDICATOR, 'quiz'),
    ('06-quiz-result.html', '答题-结算', '闯关答题', True, QUIZ_RESULT_BODY, HOME_INDICATOR, 'quiz'),
    ('07-wrong.html', '错词本', '错词本', False, wrong_body(), tabbar('wrong'), 'wrong'),
    ('08-stats.html', '统计', '学习统计', False, stats_body(), tabbar('stats'), 'stats'),
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for filename, title, nav_title, has_back, body, footer, page_css in PAGES:
        html = TEMPLATE.format(
            title=title,
            nav_title=nav_title,
            page_css=page_css,
            back='<span class="navbar-back">‹</span>' if has_back else '',
            body=body,
            footer=footer,
        )
        path = os.path.join(OUT_DIR, filename)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(html)
        print(f'生成 {filename}  (样式: page-{page_css}.css)')

    print(f'\n共 {len(PAGES)} 个页面，输出目录 {OUT_DIR}')


if __name__ == '__main__':
    main()
