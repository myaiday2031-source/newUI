# 通用门类：配色、字体、组件、密度

## 1. Token 三层与命名

| 层 | 存什么 | 使用约束 |
|---|---|---|
| Primitive | 原始值：`red-600` / `space-4` / `font-16` | 几乎不直接用于界面 |
| Semantic | 场景语义：`text-primary` / `bg-surface` / `danger` / `hover` / `focus-visible` | 换主题、换品牌色只改这一层 |
| Component | 组件引用语义：`button-primary-bg → {semantic.bg.brand}` | 不得出现硬编码色值或间距 |

命名规则：

- 用含义不用外观：`text-primary`，不要 `dark-gray`。
- 结构：类别-用途-程度，如 `bg-surface-hover`、`text-danger-strong`。
- 组件层带组件前缀：`button-`、`input-`、`card-`。
- 语义色（danger / success / warning）与基础色板解耦，只描述用途。

## 2. 配色

- 主色 + 强调色 + 中性色阶，**总色相数 ≤ 3**。
- 强调色只承担 CTA 与关键状态，不铺大面积背景。
- 暗色模式通过语义层映射实现，**不直接反色**；品牌主色进暗色前必须重做对比度映射。
- 状态不得只靠颜色：必须配文字、图标或形状。

## 3. 硬性底线

| 项 | 阈值 |
|---|---|
| 正文对比度 | ≥ 4.5:1 |
| 大文字（≥18pt 或 ≥14pt 粗）、图标、组件边界 | ≥ 3:1 |
| 触摸目标 | ≥ 44×44pt（iOS）/ 48dp（Android）；相邻可点击间距 ≥ 8pt |
| 正文（Mobile/Web） | ≥ 16px，行高 1.5–1.75 |
| 行长 | 65–75 字符 |
| 间距 | 吸附 4/8px 基准网格；间距走父级 gap，组件不向外施 margin |
| 层次 | 优先用背景色分层，阴影只给浮层与下拉菜单 |

## 4. 组件约束（只引用语义 Token）

- **按钮**：`button-primary-bg → {semantic.bg.brand}`、`button-primary-text → {semantic.text.on-brand}`、`min-height 44px`、`focus-ring → {semantic.border.focus-visible}`。
- **输入**：边框默认 `{semantic.border.default}`，聚焦 `{semantic.border.focus-visible}`，placeholder 用 `{semantic.text.disabled}`（不得低于 3:1）。
- **卡片**：`bg-surface` + `line` 描边，不叠阴影；间距用 `space-4`。
- **表格**：表头 `bg-page`，行分隔 `line`；窄屏定义列优先级并折叠为卡片。
- **状态标记**：`status.success / warning / danger` 必须同时有文字标签与图标位。

## 5. 密度上限

- Web：单屏 4–6 张卡 + 列表，表格区域内滚动，页面不横向溢出。
- Mobile：单屏聚焦一个任务。
- 大屏/PPT：单页 ≤ 6–14 行、每行 ≤ 6 词，超预算拆页。

## 6. 暗色模式

- 语义层映射，不直接复用亮色值。
- 主品牌色进入暗色模式前重做对比度映射并复测；不达标就换深一档变体。
- Mobile 默认跟随系统外观；大屏不做暗色切换，以投影可读性为准。
