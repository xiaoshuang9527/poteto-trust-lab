# Poteto Guardrails（Antigravity 项目规则）

> 本文件是 Antigravity 的项目级规则入口，保持在 100 行以内。执行任务前先读并遵守 `docs/ai/POTETO_AI_CODING_KB.md`。

## 职责范围
- 只修改 `frontend/` 和 `docs/features/`。
- 不修改 `backend/`、根目录 CI/lint/类型配置、`.github/CODEOWNERS` 或 `AGENTS.md`。需要改动时在 PR 中提出，由 Owner 决定。
- 在独立分支上工作，不与 Codex 同时改同一个文件。

## 工作方式
1. 动手前用 1 句话复述用户视角的目标，以及涉及的页面和状态流转，等 Owner 确认后再动手。
2. 严格遵守类型边界。禁止用任意 `sleep` / `setTimeout` 掩盖异步竞态；用 Playwright 的自动等待和明确的状态断言代替。
3. 严禁删除、跳过或削弱测试，禁止 `eslint-disable`、`@ts-ignore` 等压制检查的写法。
4. UI 改动完成后，必须启动真实应用，用真实浏览器或 Playwright 走通完整用户路径，包括边界情况和异常/取消状态。
5. 每个 PR 必须交付以下证据：
   - 修改前后的对比截图，或交互录屏；
   - 浏览器控制台零报错的记录；
   - E2E 测试报告；
   - 统一 `verify` 命令（建立后）的真实输出。
6. 新增或修改用户可见功能时，同步更新 `docs/features/<feature>.md`。每份功能地图写清：子功能、用户操作路径、可复跑的驱动命令、预期断言与边界情况。
7. PR 描述不超过 40 行，按知识库第 5.3 节模板书写，在 `## Verification` 中附上全部视觉与测试证据。
8. 同一问题出现第二次时，提议把它变成 Playwright 断言、测试、lint 或类型约束，而不是往规则文件里加一句话。

## 起步顺序
- 等 Codex 的 PR #1（护栏：lint、类型检查、单测、`verify`、CI、CODEOWNERS）合入 `main` 后，Antigravity 再开始 PR #2：`frontend/` 最小页面、Playwright E2E 烟雾测试、第一份 `docs/features/` 功能地图。
