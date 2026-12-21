# AGENTS.md

> 本文件是 Codex 等 AI 编程工具的项目入口，保持在 100 行以内。完整规范见 `docs/ai/POTETO_AI_CODING_KB.md`，不要把全文复制到这里。

## Project Overview
- 项目：`poteto-trust-lab`，按土豆姐（Lauren Tan, @poteto）“信任倒金字塔”方法搭建的 AI 编程试点项目。
- Stack：待定，由 PR #1 确定（建议 backend/ 用一种带类型检查的语言，frontend/ 用 TypeScript + Playwright）。
- Unified verify command：`make verify`（PR #1 建立，串联 format check → lint → typecheck → test → build）。PR #1 之前此命令尚不存在。

## Required Reading
- 非平凡任务、搭建或修改护栏、开 PR、做验证、复盘之前，必须先读 `docs/ai/POTETO_AI_CODING_KB.md`。

## Directory Boundaries
- `backend/`：Codex 负责。后端 API、核心业务逻辑与单元测试。严禁引入前端文件。
- `frontend/`：Antigravity 负责。UI 与 Playwright E2E，只通过共享契约调用后端。
- `docs/features/`：用户视角功能地图（Feature Maps），主要由 Antigravity 维护。
- `docs/ai/`：工程规范知识库。
- 根目录护栏配置（`.github/`、lint/类型配置、`AGENTS.md`、本文件）：默认由 Codex 在 PR #1 建立，之后修改须经 Owner 批准。
- 各 Agent 在独立分支上工作，不修改对方负责的目录，不与另一个 Agent 同时改同一个文件。

## Non-Negotiable Rules
1. 动手前用 1 句话复述目标与最小改动范围，等 Owner 确认后再写代码。
2. 遵循 Red/Green TDD：先写一个会失败的测试并确认它因正确的原因失败，再写最小实现让它通过，然后在测试保护下重构。
3. 严禁删除、跳过或削弱测试，严禁用 `@ts-ignore` / `@ts-expect-error` / `# type: ignore` / `eslint-disable` 压制检查；严禁擅自修改 CI、lint、类型配置或 CODEOWNERS 来绕过失败。
4. 每次改动必须运行统一 `verify` 命令并附上真实运行证据（测试日志、命令输出、截图或录屏）。“编译通过”不算完成证明。
5. 同一错误出现第二次时，优先提议把它左移（Shift Left）到 Layer 1（结构/类型，让错误写不出来）或 Layer 2（Lint/类型检查/测试），不要往本文件追加文字规则。

## PRs
- 一个 PR 只做一件事；在独立分支上工作，不直接提交到 `main`。
- PR 标题格式 `type(scope): subject`；PR 描述不超过 40 行，模板见知识库第 5.3 节。
