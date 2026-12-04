# ui-design-rules

给 AI 用的 **UI 设计规则引擎** skill：输入任意产品页面（Web / Mobile / 大屏 / PPT），输出可被设计工具与前端代码直接消费的规则——Token 三层结构、配色与字体约束、三端执行阈值、组件级规范、验收清单。命中党建场景时切到党建专门门类。

不是设计灵感清单，是带数值和阈值的执行约束，并且把"能不能过"交给脚本判定。

## 目录结构

```
ui-design-rules/
├── SKILL.md                       # 入口：铁律 + 判定 + 条件加载表 + 输出契约 + 验证循环
├── references/
│   ├── general.md                 # 通用门类：Token 命名、配色、底线、组件、密度
│   ├── dangjian.md                # 党建门类：两档色板、支部管理端骨架、大屏叙事、迎检可信度
│   ├── media-thresholds.md        # 三端阈值表 + pt/px 换算 + PPT 信息型汇报例外
│   ├── output-format.md           # 四块输出模板与反例
│   └── review-checklist.md        # 三级评审清单（Blocker/Major/Minor）
├── scripts/
│   ├── contrast.mjs               # WCAG 对比度实测
│   ├── audit_tokens.py            # 整份 Token 校验（三层/硬编码/色相数/对比度）
│   └── tokens_to_css.mjs          # Token → CSS 变量（可选 TS 导出）
├── examples/
│   ├── dangjian-tokens.json       # 庄重档三层 Token（可直接 audit 通过）
│   └── dangjian-tokens-vivid.json # 提亮档三层 Token
├── evals/cases.md                 # 触发用例与输出断言，支持带/不带 skill 对比
├── CHANGELOG.md
└── README.md
```

## 安装到 DeepSeek Harness

技能目录（优先级从高到低）：

| 位置 | 作用范围 |
|---|---|
| `<项目根>/.dsh/skills/ui-design-rules/` | 仅当前项目 |
| `<项目根>/.agents/skills/ui-design-rules/` | 仅当前项目（兼容 agents 目录） |
| `~/.dsh/skills/ui-design-rules/` | 当前用户全部会话 |

```powershell
# Windows：装到用户级
New-Item -ItemType Directory -Force "$env:USERPROFILE\.dsh\skills" | Out-Null
Copy-Item -Recurse -Force .\ui-design-rules "$env:USERPROFILE\.dsh\skills\ui-design-rules"
```

装好后目录里必须有 `SKILL.md`，frontmatter 的 `name` 与目录名一致。Harness 监听目录变化，新建会话即出现在技能目录里。

## 使用

- **自动触发**：说"给我一套支部管理端的设计规范""评审这个页面的配色和字号""把这份 PPT 美化一下"。
- **手动触发**：会话里输入 `/ui-design-rules`。
- 输出固定四块：判定 → 语义 Token 表 → 页面/组件结构 → 执行清单。

## 校验与落地

```bash
node scripts/contrast.mjs "#FFFFFF" "#A31F24"                    # 单对色值，exit 0 = 过 AA
python scripts/audit_tokens.py examples/dangjian-tokens.json     # 整份 Token 校验
node scripts/tokens_to_css.mjs examples/dangjian-tokens.json --out tokens.css
EMIT_TS=1 node scripts/tokens_to_css.mjs examples/dangjian-tokens.json --out tokens.css
```

已实测的关键对比度：

| 前景 / 背景 | 对比度 | 结论 |
|---|---|---|
| `#FFFFFF` / `#A31F24` | 7.56:1 | 庄重档品牌区块白字，可用 |
| `#FFFFFF` / `#C8102E` | 5.88:1 | 提亮档上限，仍达 AA |
| `#F4D9B4` / `#A3111F` | 5.81:1 | 深底正文级浅金 |
| `#C9A46A` / `#A3111F` | 3.39:1 | 仅 ≥24pt 关键数字 |
| `#C9A46A` / `#FFFFFF` | 2.33:1 | 禁用（暖金不上白底正文） |

## 设计依据

- 规范骨架遵循 Anthropic Agent Skills 的渐进式披露：元数据 → SKILL.md 正文 → 按需加载的 references/scripts。
- 三级加载与"条件触发而非甩锅"的写法参考 `Dicklesworthstone/meta_skill` 的 best-practices 与 devhints 的 skills cheatsheet。
- 高频反模式库参考 [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) 收录的设计类技能。
- 官方说明：[Equipping agents with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)。

## License

MIT
