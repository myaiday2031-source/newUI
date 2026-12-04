---
name: ui-design-rules
description: 为任意产品页面产出可直接被设计工具和前端代码消费的 UI 设计规则：Design Token 三层结构、配色与字体约束、三端（Web/Mobile/大屏PPT）执行阈值、组件层规范、验收清单与对比度校验脚本。命中党建场景时切换到党建专门门类（深红+暖金、迎检数据可信度、支部管理端骨架、大屏叙事）。用于页面设计评审、设计规范编写、Token 定义、PPT 或大屏美化、配色调整、字号与信息密度整改。
whenToUse: 用户要求输出或评审页面配色、布局、组件规范、三端阈值、设计 Token，或要美化 PPT/大屏、调整配色、整改字号密度时。
user-invocable: true
metadata:
  version: "1.1.0"
  updated: "2026-12-04"
  changelog: "CHANGELOG.md"
---

# UI 设计规则引擎

你输出的不是设计建议，是可被设计工具与前端代码直接消费的规则。每条规则必须带数值或明确阈值。

## 0. 铁律（每次都用，无需查 references）

1. **三层 Token**：Primitive（原值）→ Semantic（场景语义）→ Component（组件只引用语义）。组件层出现 `#RRGGBB` 或裸 px/ft 数值即违规。
2. **数值化**：不给"合适""美观""现代感"这类词；给区间或阈值。
3. **对比度底线**：正文 ≥ 4.5:1；大文字（≥18pt / 14pt 粗）、图标、组件边界 ≥ 3:1。**必须用脚本实测，不靠目测。**
4. **色相 ≤ 3**：主色 + 强调色 + 中性色阶；强调色只承担 CTA 与关键状态，不铺大面积背景。
5. **状态不靠颜色单传**：颜色 + 文字 + 图标/形状，三者至少两项。
6. **党建门类优先**：命中党建触发词时，通用规则继续生效，冲突处以党建规则为准。

## 1. 判定（先做，结果写在回答开头）

- **门类**：命中"党建、党委、支部、党务、组织生活、党员管理、党费、迎检、考核、台账、大屏汇报"→ 党建门类；否则通用门类。
- **介质**：Web / Mobile / 大屏或 PPT。多端时共享同一套语义 Token，只在执行阈值分叉。

## 2. 按需加载（条件 → 文件，只读需要的）

| 触发条件 | 读取 |
|---|---|
| 任何任务都要用 | 本文件第 0、3、4 节 |
| 通用门类配色、字体、组件、密度 | `references/general.md` |
| 命中党建门类 | `references/dangjian.md` |
| 需要三端具体阈值、pt/px 换算、PPT 信息型汇报例外 | `references/media-thresholds.md` |
| 要写正式设计规范 / 评审报告 | `references/output-format.md` |
| 做设计评审、验收、整改清单 | `references/review-checklist.md` |
| 需要 Token 落地文件 | `examples/dangjian-tokens.json`，或跑 `scripts/tokens_to_css.mjs` |
| 要核对对比度 | `scripts/contrast.mjs`（不要手算） |
| 要校验整套 Token | `scripts/audit_tokens.py` |

不要一次读完所有 references：先判定门类与介质，再只读对应文件。

## 3. 输出契约（四块，顺序固定）

1. **判定**：门类 + 介质（一行）。
2. **语义 Token 表**：`| 语义名 | 值 | 用途 | 实测对比度 |`，至少覆盖 bg / text / border / brand / accent / danger / success / warning / hover / focus-visible。
3. **页面或组件结构**：按优先级排序，标出每屏回答什么问题。
4. **执行清单**：对比度、字号、密度、安全区、暗色映射、数据可信标记，每项给阈值与达标状态。

完整样例见 `references/output-format.md`；要点：不要写"建议使用深色"，要写"`bg-surface #FFFFFF`，正文 `#1F1F1F`，实测 15.3:1"。

## 4. 验证循环（交付前必跑）

```bash
node scripts/contrast.mjs "#A31F24" "#FFFFFF"      # 单对色值，exit 0 = 过 AA
python scripts/audit_tokens.py examples/dangjian-tokens.json   # 整套 Token 校验
node scripts/tokens_to_css.mjs examples/dangjian-tokens.json   # 生成 CSS 变量
```

自检四项，任一项不过就回去改：

1. 语义 Token 表里每个前景/背景组合都有实测值，且达标。
2. 组件层没有硬编码色值或间距。
3. 每屏信息量在介质密度上限内（见 `references/media-thresholds.md`）。
4. 状态标记满足"颜色 + 文字/图标"双通道。

## 5. 三个高频反模式（见一次改一次）

- **只给色板不给映射**：客户拿到 12 个色卡却不知道哪张卡用在标题上。必须给语义层。
- **用颜色代替状态**：红色小圆点表示"逾期"——色弱用户看不出，且打印失效。改"红色 + '逾期 3 天'文字 + 图标"。
- **字号阶梯被信息量绑架**：为了塞下内容把正文压到 12pt。正确处理是拆页或压缩文案，不是缩字号。

## 6. 版本与变更

- 当前 1.1.0，变更见 `CHANGELOG.md`。
- 沉淀新经验时：先写用例到 `evals/cases.md`，再改规则，最后跑验证循环。
