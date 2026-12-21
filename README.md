# poteto-trust-lab

按土豆姐（Lauren Tan, @poteto）的“信任倒金字塔”（Inverted Pyramid of Trust）方法搭建的 AI 编程试点项目。目标是跑通一套让 AI 大量产出代码时仍能保证质量的工程环境：先搭护栏（CI、lint、类型检查、测试），再写功能；AI 每犯一次错，就把它变成自动检查；审核时看验证证据，不逐行读 diff。

## 目录结构

```text
poteto-trust-lab/
├── AGENTS.md                        # Codex 自动读取的极简入口（<100 行）
├── .agent/rules/
│   └── poteto-guardrails.md         # Antigravity 项目级规则（<100 行）
├── docs/
│   ├── ai/
│   │   └── POTETO_AI_CODING_KB.md   # 完整工程知识库（两个工具按需读取）
│   └── features/                    # 功能地图（Feature Maps）
├── backend/                         # Codex 负责：后端、核心逻辑、单元测试
├── frontend/                        # Antigravity 负责：前端、UI、Playwright E2E
└── README.md
```

## 分工

| 角色 | 职责 |
| --- | --- |
| 项目军师 | 定方案、拆 Issue、写验收标准，独立审核 PR（看设计方向和验证证据） |
| Codex | 后端、核心逻辑、单元测试，以及护栏配置（lint、类型检查、CI、CODEOWNERS） |
| Antigravity | 前端、UI、Playwright E2E、功能地图，交付截图/录屏等视觉证据 |
| 主公（Owner） | 确认任务范围、批准护栏相关改动、最终合并 PR |

## 起步顺序

1. **PR #1（Codex）：只搭护栏，不写业务代码。** 在 `backend/` 建立最小骨架、lint、类型检查、单元测试框架和统一 `verify` 命令；配置 GitHub Actions CI 和 `.github/CODEOWNERS`（保护 CI、lint、类型配置）。故意制造一次错误确认 CI 能拦下，再修复变绿。
2. **PR #2（Antigravity）：PR #1 合入后开始。** 在 `frontend/` 建立最小页面、Playwright E2E 烟雾测试和第一份 `docs/features/` 功能地图，交付页面截图或录屏、控制台零报错记录和 E2E 报告。
3. 之后按功能拆小 PR，每个 PR 附真实证据，重复出现的错误左移成 lint、类型或测试。

## 说明

- 本项目只使用项目级配置，不修改 Codex 或 Antigravity 的全局配置。
- 推送到 GitHub、设置分支保护等后续步骤另行进行。
