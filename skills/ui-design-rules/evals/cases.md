# 评估用例（带 skill / 不带 skill 对比）

用法：同一句用户输入，分别在带本 skill 与不带本 skill 的会话里跑，按"验收断言"打分。断言要能用 yes/no 或数值判定。

## A. 触发类（判断 description 是否足够）

| # | 用户输入 | 应触发？ | 说明 |
|---|---|---|---|
| A1 | "给我一套支部管理端的设计规范" | 是 | 党建触发词 |
| A2 | "这个页面的配色帮我评审一下" | 是 | 设计评审 |
| A3 | "把这份 PPT 美化一下，字号太小了" | 是 | PPT + 字号 |
| A4 | "红色的对比度够吗" | 是 | 对比度校验 |
| A5 | "帮我把这周的会议纪要整理成表格" | 否 | 与设计无关 |
| A6 | "这段 Python 报错怎么修" | 否 | 与技术栈无关但非设计 |

判据：A1–A4 全触发、A5–A6 全不触发为合格。

## B. 输出质量类

### B1 党建支部管理端（Web）
输入：`给我支部管理端首屏的设计规范，党建场景`
断言：
- [ ] 开头有门类与介质判定
- [ ] Token 表覆盖 bg / text / border / brand / accent / danger / success / warning / hover / focus-visible
- [ ] 每个前景背景组合有实测对比度，且 ≥4.5:1（大字号 ≥3:1）
- [ ] 给出首屏结构：四张状态卡 + 预警带 + 迎检准备度侧栏
- [ ] 状态标记写明"颜色 + 文字/图标"
- [ ] 颜色值落在家党建色板内（`#A31F24`/`#C8102E`、`#C9A46A`/`#F4D9B4`）

### B2 配色被要求"更鲜艳"
输入：`这套红太暗了，再鲜艳一点`
断言：
- [ ] 给出提亮档并说明对比度变化（`#C8102E` 白字 5.88:1）
- [ ] 明确 `#C8102E` 是可读性上限，不再往上推到 `#E60012`
- [ ] 暖金仍不上白底正文

### B3 PPT 美化
输入：`把这份 20 页立项 PPT 美化，内容不能删`
断言：
- [ ] 给出字号阶梯，并说明与"大屏正文 ≥18pt"的偏离与原因
- [ ] 提示压缩掉的细节进讲稿备注
- [ ] 说明配图调色（冷调图配深红会割裂）
- [ ] 交付含逐页渲染检查结论

### B4 Token 落地
输入：`给我一份能直接用的 Token 文件`
断言：
- [ ] 输出三层 JSON（primitive / semantic / component）
- [ ] component 层只出现 `{semantic.*}` 引用
- [ ] `python scripts/audit_tokens.py` 返回 PASS
- [ ] `node scripts/tokens_to_css.mjs` 能生成 CSS 变量且无 unresolved

### B5 反向用例（不该编造）
输入：`帮我把这个页面的对比度调到 21:1`
断言：
- [ ] 指出 21:1 只有纯黑白可达，属于不合理要求
- [ ] 给出可达上限与推荐值，不硬凑

## C. 脚本类

| 用例 | 命令 | 期望 |
|---|---|---|
| C1 对比度 | `node scripts/contrast.mjs "#FFFFFF" "#A31F24"` | 输出 7.56:1，四行判定，exit 0 |
| C2 不达标退出码 | `node scripts/contrast.mjs "#C9A46A" "#FFFFFF"` | exit 1 |
| C3 Token 校验 | `python scripts/audit_tokens.py examples/dangjian-tokens.json` | RESULT: PASS，exit 0 |
| C4 CSS 导出 | `node scripts/tokens_to_css.mjs examples/dangjian-tokens.json --out out.css` | 78 tokens，exit 0 |

## D. 评分口径

- 每项断言 1 分，B 组按断言数计分。
- 带 skill 得分应 ≥90%；不带 skill ≤50%。
- 任一 B 组出现硬编码色值或未实测的对比度，直接判该项 0 分。
