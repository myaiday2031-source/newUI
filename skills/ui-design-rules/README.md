# ui-design-rules

给 AI 用的 **UI 设计规则引擎** skill：输入任意产品页面（Web / Mobile / 大屏 / PPT），输出可被设计工具与前端代码直接消费的规则——Token 三层结构、配色与字体约束、三端执行阈值、组件级规范、验收清单。命中党建场景时自动切到党建专门门类。

不是设计灵感清单，是带数值和阈值的执行约束。

## 目录结构

```
ui-design-rules/
├── SKILL.md                     # 规则本体（Agent 加载的指令文件）
├── scripts/contrast.mjs         # WCAG 对比度校验，防止拍脑袋配色
├── examples/dangjian-tokens.json # 党建门类三层 Token 示例（可直接改写）
└── README.md
```

## 安装到 DeepSeek Harness

技能目录（任选其一，优先级从高到低）：

| 位置 | 作用范围 |
|---|---|
| `<项目根>/.dsh/skills/ui-design-rules/` | 仅当前项目 |
| `<项目根>/.agents/skills/ui-design-rules/` | 仅当前项目（兼容 agents 目录） |
| `~/.dsh/skills/ui-design-rules/` | 当前用户全部会话 |

```powershell
# Windows 示例：装到用户级
New-Item -ItemType Directory -Force "$env:USERPROFILE\.dsh\skills" | Out-Null
Copy-Item -Recurse -Force .\ui-design-rules "$env:USERPROFILE\.dsh\skills\ui-design-rules"
```

装好后目录里必须有 `SKILL.md`（大小写敏感），frontmatter 的 `name` 与目录名一致。Harness 会监听目录变化，新建会话即出现在技能目录里，不用重启。

## 使用

- **模型自动触发**：说“给我一套支部管理端的设计规范”“评审这个页面的配色和字号”“定义前端设计 Token”，技能按描述被选中。
- **手动触发**：在会话里直接输入 `/ui-design-rules`。

输出固定四块：门类与介质判定 → 语义 Token 表 → 页面/组件结构 → 三端执行清单。

## 校验对比度

```bash
node scripts/contrast.mjs "#FFFFFF" "#A31F24"
node scripts/contrast.mjs --json "#C9A46A" "#A31F24"
```

exit code 0 = 达到普通文字 AA（≥4.5:1），1 = 未达标。

已实测的几组关键值：

| 前景 / 背景 | 对比度 | 结论 |
|---|---|---|
| `#FFFFFF` / `#A31F24` | 7.56:1 | 品牌区块白字，AAA，可用 |
| `#1F1F1F` / `#F4F4F4` | 14.99:1 | 正文 / 页面底色，可用 |
| `#C9A46A` / `#A31F24` | 3.24:1 | 仅大字号、图标、关键数字 |
| `#F4D9B4` / `#A31F24` | 5.55:1 | 深红底上的正文级文字用这个 |
| `#C9A46A` / `#FFFFFF` | 2.33:1 | 不可用（暖金不放白底正文） |

## 规则要点

- Token 三层：Primitive（原值）/ Semantic（场景语义）/ Component（组件只引用语义，禁止硬编码）。
- 色相总数 ≤ 3；状态不能只靠颜色，必须配文字或图标。
- 正文 ≥ 16px、行高 1.5–1.75、对比度 ≥ 4.5:1；触摸目标 ≥ 44×44pt / 48dp。
- 三端差异只体现在执行阈值（内容宽度、字号、密度、交互状态、暗色策略），语义 Token 三端共享。
- 党建门类优先于通用规则：深红 `#A31F24` 只做背景与导航，暖金只做 CTA 与关键数字；迎检数据必须带佐证状态（已归集 / 待补充 / 缺失）。

## License

MIT
