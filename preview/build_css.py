#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把小程序的 WXSS 转换成浏览器可用的 CSS，供截图预览使用。

关键点：小程序的页面 WXSS 是**按页面隔离**的，同名类在不同页面互不影响。
因此这里不能把所有页面样式合并成一个文件，必须：
    app.css         <- app.wxss（全局）
    page-<name>.css <- pages/<name>/<name>.wxss（仅该页面）

转换规则：
  1. rpx -> px：750rpx 对应屏宽，按 iPhone X 逻辑宽度 375px 计算，1rpx = 0.5px
  2. page 选择器 -> body
  3. env(safe-area-inset-bottom) -> 0px

用法：python preview/build_css.py
"""

import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE, 'preview')

RPX = re.compile(r'(-?\d*\.?\d+)rpx')


def rpx_to_px(text: str) -> str:
    def repl(m):
        value = float(m.group(1)) * 0.5
        if value == int(value):
            return f'{int(value)}px'
        return f'{value:g}px'
    return RPX.sub(repl, text)


def convert(css: str) -> str:
    css = rpx_to_px(css)
    # page 选择器换成 body；前面不能是 . 或字母数字，避免误伤 .page
    css = re.sub(r'(?<![.\w-])page\s*\{', 'body {', css)
    css = css.replace('env(safe-area-inset-bottom)', '0px')
    return css


def write(name: str, content: str) -> str:
    path = os.path.join(OUT_DIR, name)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    return f'{name} ({len(content)} 字节)'


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    done = []

    app_wxss = os.path.join(BASE, 'app.wxss')
    if os.path.exists(app_wxss):
        with open(app_wxss, encoding='utf-8') as f:
            done.append(write('app.css', convert(f.read())))

    pages_dir = os.path.join(BASE, 'pages')
    for name in sorted(os.listdir(pages_dir)):
        wxss = os.path.join(pages_dir, name, f'{name}.wxss')
        if os.path.exists(wxss):
            with open(wxss, encoding='utf-8') as f:
                done.append(write(f'page-{name}.css', convert(f.read())))

    for item in done:
        print('已生成', item)


if __name__ == '__main__':
    main()
