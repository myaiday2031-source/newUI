# 变更记录

## 1.1.0 — 2026-12-04

按 Anthropic Agent Skills 规范与高星技能库的共性做法重构（参考：Anthropic《Equipping agents with Agent Skills》、devhints skills cheatsheet、Dicklesworthstone meta_skill best-practices、ComposioHQ/awesome-claude-skills）。

**结构（progressive disclosure）**
- SKILL.md 从 ~200 行压到 ~100 行，只留铁律、判定、加载表、输出契约、验证循环、反模式。
- 细节拆到 `references/`：`general.md`（通用门类）、`dangjian.md`（党建门类）、`media-thresholds.md`（三端阈值与换算）、`output-format.md`（四块模板）、`review-checklist.md`（三级评审清单）。
- 新增 `evals/cases.md`：触发用例 + 输出断言 + 评分口径，支持"带 skill / 不带 skill"对比。

**脚本（确定性判断不进上下文）**
- 新增 `scripts/audit_tokens.py`：校验三层齐全、component 层无硬编码、最小语义集、contrastChecks 达标、Primitive 色相数 ≤3。
- 新增 `scripts/tokens_to_css.mjs`：三层 Token → CSS 变量（可选 TS 导出），自动解析 `{semantic.*}` 引用。
- `scripts/contrast.mjs` 保留，补 `--json` 用法示例。

**规则内容**
- 党建门类新增"庄重档 / 提亮档"两档色板（`#A31F24` vs `#C8102E`），附 6 组实测对比度与选档规则。
- 新增 pt/px/画布换算：大屏 1920×1080 阈值换算到 960×540pt 的 PPT 系数 0.667。
- 新增"PPT 信息型汇报例外"：正文 16–18pt、注释 13–14pt 的折中执行，配套拆页与讲稿备注纪律。
- 新增 PPT 实战三条：配图调色（暖红双色调）、深红区块分隔线取亮一档红、白底强调数字用深红不用暖金。
- 评审清单按 Blocker / Major / Minor 三级，各条带判定方法与修复动作。

**示例**
- `examples/dangjian-tokens.json` 重写为可过 audit 的版本（29 primitive / 24 semantic / 27 component）。
- 新增 `examples/dangjian-tokens-vivid.json`（提亮档）。

## 1.0.0 — 2026-12-04

初版：Token 三层结构、通用门类全球规则、三端阈值表、党建专门门类、四块输出格式、contrast.mjs。
