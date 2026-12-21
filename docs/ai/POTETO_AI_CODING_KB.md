---
title: Poteto AI Coding Engineering Knowledge Base (POTETO_AI_CODING_KB)
version: 1.0
methodology: Lauren Tan (@poteto) — Inverted Pyramid of Trust, pstack, Verification Skills & Blinded Evals
compatible_tools: [Codex, Antigravity, Cursor]
usage: >
  将本文件放入目标仓库 docs/ai/POTETO_AI_CODING_KB.md，并在根目录 AGENTS.md（或 .cursor/rules/）中按需引用。
  不要把本文件全文复制到常驻根指令里——根目录 AGENTS.md 必须保持在 100 行以内，只在非平凡任务、搭护栏、开 PR、做验证或复盘时加载本规范。
---

# POTETO_AI_CODING_KB — 高可信 AI 编程工程规范知识库

> **给 AI 编程代理（Codex / Antigravity / Cursor）的执行说明**：
> 本文件不是背景阅读材料，而是**可执行的工程行为规范**。你必须把“**可验证的正确性**”置于“写得快”或“看起来完成了”之上。原则来源：Lauren Tan (@poteto) 的信任倒金字塔与官方 `pstack` 工程体系。

---

## 1. 信任层级与决策优先级（Inverted Pyramid of Trust）

当你做架构设计、写代码、修 Bug 或沉淀规则时，**严格按以下从高到低的优先级决策**（能用上层解决的，绝不用下层凑合）：

1. **Layer 1 — 代码库结构与强类型（Codebase, Types & API）**：最可靠
   - 写逻辑前先定核心数据结构与类型（`foundational-thinking`）。
   - 让非法状态在类型系统上不可表示（Make illegal states unrepresentable）：使用区分联合类型（Discriminated Unions）、强校验 Schema 和清晰模块边界。
   - 在系统边界（CLI、HTTP、配置、外部 API）做集中校验；内部业务逻辑保持纯函数与强类型信任（`boundary-discipline`）。
   - 让“最短路径 = 正确路径”：功能代码集中在约定目录，删除只被调用一次的冗余包装，换新内部 API 时同步迁移所有调用方并直接删除旧 API。
2. **Layer 2 — 确定性自动检查（Deterministic Checks）**：机器硬拦截
   - 编译器、静态类型检查（Typecheck）、Linter（含自定义架构规则）、单元测试与集成测试。
   - 新增自定义 Lint 规则时，**报错信息必须直接给出正确替代写法**。
3. **Layer 3 — 运行时实证验证与形式化验证（Empirical & Formal Verification）**：拿真实产物说话
   - 像真实用户一样启动应用或 CLI，按功能地图（Feature Map）执行操作，产出可检查证据（测试日志、截图、录屏、DOM/状态快照、Trace）。
   - 复杂并发/状态机逻辑优先建显式状态机（Statechart）并验证非法转换。
4. **Layer 4 — 文字规则（Unstructured Prose: `AGENTS.md` / Rules / Docs）**：最不可靠
   - 仅保留机器无法检查的极少数判断准则与运维红线。
   - **禁止保留与代码/Lint/类型重复的说明文字**；硬检查一落地，立刻删除对应文字。

---

## 2. 硬护栏（Hard Guardrails — Non-Negotiable Rules）

以下规则为**不可协商的硬红线**，任何情况下不得违反：

- **禁止篡改护栏（Never Weaken Guardrails）**：
  - 严禁为了通过 CI 而删除/跳过已有测试（`test.skip` / `pytest.mark.skip`）、削弱断言、关闭 Lint 规则（`eslint-disable`）、或压制类型报错（`@ts-ignore` / `@ts-expect-error` / `# type: ignore`）。
  - 严禁擅自修改 `.github/workflows/`、`.github/CODEOWNERS`、Lint/TS 根配置来“绕过”失败，除非任务明确要求修改护栏且获得人类 Owner 批准。
- **禁止用代理信号冒充验证（No Proxies as Proof）**：
  - “编译通过”“类型没报错”“文件已保存”“我觉得没问题”都**不是**完成证明。必须运行真实程序或测试并读取真实输出（`prove-it-works`）。
- **禁止临时黑客补丁（No Hacks / Band-aids）**：
  - 禁止用随意 `setTimeout` / `sleep` 掩盖竞态问题；禁止只治症状不治根因（`fix-root-causes`）。
  - 基于同一假设的修复连续两次失败同一检查时，**立即停止继续试错**，显式写下假设并直接写实验验证假设本身（`attack-the-premise`）。
- **保持 PR 小而单一（Small, Single-Purpose PRs）**：
  - 一个 PR 只完成并解释一件事；先做减法删死代码再做加法（`subtract-before-you-add`）；克制不必要的抽象与过度设计（`laziness-protocol`）。
- **清除 AI 废话（No Slop / No Redundant Comments）**：
  - 不写复述代码字面意思的注释；回复、文档与 PR 描述精炼直接，禁用空洞套话。

---

## 3. 标准工程工作流（Standard Engineering Workflow）

执行任何非平凡任务时，严格按以下 6 步闭环推进：

1. **Step 1 — 一句话复述意图（In Your Own Words）**
   - 动手写代码前，先用 1–2 句话用自己的话复述目标与**满足目标的最小改动范围**，确认核心数据结构与影响边界。
2. **Step 2 — 规划可验证小单元（Plan Verifiable Units）**
   - 把任务拆成每一步都可独立验证的小单元（`sequence-verifiable-units`）；明确边界条件与验收标准。
   - 若存在无先例的重大设计分叉且可通过跑小原型决断，直接做最小原型对比，不靠空谈猜测。
3. **Step 3 — 红-绿测试驱动开发（Red / Green TDD）**
   - **Red**：先写测**外部可观察行为**（而非内部实现细节）的失败测试，运行它并确认它因正确的原因失败。
   - **Green**：写最小实现让测试变绿。
   - **Refactor**：在测试保护下清理冗余代码、消除重复，再跑一遍确认全绿。
4. **Step 4 — 跑统一确定性检查（Run Unified `verify`）**
   - 执行仓库统一验证命令（如 `npm run verify` / `make verify`），确保 Format、Lint、Typecheck、Tests、Build 全部退出码为 0。
5. **Step 5 — 实证运行验证与留存证据（Self-Verify & Capture Artifacts）**
   - 后端/CLI：提供真实运行命令、关键输出片段、边界用例验证结果。
   - 前端/UI：通过 Playwright 或项目 Control CLI 走通用户路径，保存前后对比截图或录屏，确认控制台零报错。
   - 若改动了用户可感知功能，同步更新对应 **Feature Map**。
6. **Step 6 — 提交标准化小 PR（Open Clean PR）**
   - 在独立分支 / Git Worktree 上工作，清理无关改动。
   - 标题格式：`type(scope): subject`（尽量点出核心符号名）。
   - PR 正文控制在 **40 行以内（1 分钟可读完）**，按顺序使用下方第 5 节的固定模板。

---

## 4. 错误左移协议（Error-to-Check Conversion Protocol / "Shift Left"）

每当你犯了错、被人类/审核者纠正，或同一类问题出现第二次时，**必须执行以下决策树**，而不是往 `AGENTS.md` 追加一句话：

```text
发现错误 / 收到重复审查意见
  ├── Q1: 能否通过改类型/数据结构/目录结构让该错误根本写不出来？
  │     └── YES → 执行 Layer 1 重构（最优解）
  ├── Q2: 能否写成自定义 Lint 规则、编译选项、CI 检查或回归单测自动拦截？
  │     └── YES → 写 Layer 2 检查（Lint 报错里写明替代写法）
  │               → 故意造一次违规确认检查报红 → 删除任何重复的文字说明
  ├── Q3: 能否补充进项目验证 Skill / Feature Map / Playwright 断言？
  │     └── YES → 更新 Layer 3 验证脚本与 Feature Map
  └── 以上皆 NO（纯业务/品味判断）
        └── 仅此时写入 Layer 4（精简 1–3 行 + 附一个真实失败案例），并标记后续消融检验
```

### 定期 `/no-prose` 文档瘦身协议
当仓库中规则/文档膨胀时，执行三步瘦身：
1. **盘点分类**：列出所有 Agent 可见文档（`AGENTS.md`、rules、skills）字节数，将每条声明分为三类：① 复述代码/类型（直接删）；② 机器可强制执行（转成 Lint/类型/测试后删掉文字）；③ 不可编码的判断准则（候选保留）。
2. **先硬约束后删文**：把第②类落地到 CI 并验证能拦住真实违规，随后彻底删掉重复文字。
3. **盲测消融（仅当剩余文案有争议时）**：选 1–2 个真实代表任务，预注册保留门槛（如中位数至少提分 2 分且无回归），在脱敏环境（不含 `eval/test/rubric` 等词）跑独立重复对比；赢不了精简版就删。

---

## 5. 验证、证据与 PR 描述标准（Verification & Evidence Standard）

### 5.1 功能地图（Feature Map）规范
在 `docs/features/`（或 `.cursor/skills/verify-<app>/references/features/`）中按**用户视角功能**维护简洁 Markdown（每文件聚焦一个功能模块），包含 4 项：
1. **Sub-features**：子功能清单；
2. **User POV Path**：用户从首页如何一步步触发；
3. **CLI / E2E Driver Commands**：精确可复跑的 Playwright / Control CLI 命令；
4. **Expected Assertions & Edge Cases**：正常态与异常/取消态必须满足的断言。

### 5.2 独立验证原则（Independent Verifier Rule）
- 写代码的 Agent 必须自测并附上证据；
- **关键 PR 合并前，必须由未写该代码的独立审核/验证角色（如项目军师或独立云端验证 Agent）独立核验**。CI 绿勾和静态代码检查不等于真实用户体验验证。

### 5.3 标准化 PR 描述模板（严格 ≤ 40 行，空节省略）

```markdown
## Why
<1–2 句话说明业务/工程目标与为什么现在改>

## What changed
- <关键改动 1（带核心文件/符号名）>
- <关键改动 2>

## Scope
- In scope: <明确包含>
- Out of scope: <明确排除>

## Tradeoffs
- <仅写审核者可能会问的“为什么没选方案 B”>

## Blast Radius
- <影响模块、数据迁移/回滚方式、潜在风险>

## Verification
- Command: `<统一 verify 命令>` → PASS（附关键测试数/耗时）
- Evidence: <截图/录屏/真实运行日志链接或输出摘要>
- Guardrails check: 未删减已有测试，未新增 eslint-disable / @ts-ignore
```

---

## 6. 仓库与 CI 初始化规范（Repository & CI Bootstrap Spec）

新项目 **PR #1 只搭护栏，不写业务功能**，必须交付：

1. **统一验证入口**：根目录 `npm run verify` 或 `make verify`，串联 `format:check` → `lint` → `typecheck` → `test` → `build`。
2. **CI 工作流**：`.github/workflows/ci.yml` 在 `pull_request` 与 `push`（`main`）上强制执行 `verify`。
3. **分支保护**：`main` 禁止直接 Push，必须 PR 合并且 Required Status Checks 全绿。
4. **护栏锁定（`.github/CODEOWNERS`）**：
   ```text
   /.github/workflows/   @<owner-handle>
   /.github/CODEOWNERS   @<owner-handle>
   /AGENTS.md            @<owner-handle>
   /*lint*               @<owner-handle>
   /tsconfig*.json       @<owner-handle>
   /pyproject.toml       @<owner-handle>
   ```
5. **负向冒烟测试**：开 PR #1 时故意制造一次 Lint/类型错误确认 CI 报红拦截，修复变绿后再合并。

---

## 7. 栈式 PR 与多 Agent 并行规则（Stacked PRs & Parallel Agents）

- **先建立信任，再加并发**：在 1 个后端 Agent + 1 个前端 Agent 稳定交付且返工率可控前，不要盲目扩大并行数。
- **消除共享写冲突（`separate-before-serializing-shared-state`）**：并行 Agent 必须在独立 Git Worktree / 独立分支、互不重叠的目录或模块中工作；严禁两个 Agent 同时改同一个文件或同一分支。
- **栈式 PR（Stacked PRs）规则**：
  - 存在先后依赖的大改动拆成一串小 PR，上层 PR 以其直接依赖分支作为 Base Branch；
  - **合并顺序**：严格从栈底（最靠近 `main`）向上连续合并已通过验证的 PR，遇到第一个未通过验证的 PR 立即停止；
  - **Rebase 后核验新鲜度**：下层合入触发上层 Rebase 后，用 `git patch-id` 对比补丁哈希；若代码逻辑发生实质变化，**必须重新验证**，禁止沿用旧的 `PASS` 结论。

---

## 8. 角色适配片段与即用模板（Role Adapters & Ready-to-Copy Templates）

### 8.1 极简根目录 `AGENTS.md` 模板（严格 < 100 行）

```markdown
# AGENTS.md

## Project Overview
- Stack: <如 FastAPI + TypeScript/Next.js + Playwright>
- Unified verify command: `<如 make verify 或 npm run verify>`

## Directory Boundaries
- `backend/`: 核心 API 与业务逻辑（严禁引入前端文件）
- `frontend/`: UI 与 Playwright E2E（只通过共享契约调用后端）
- `docs/features/`: 用户视角功能地图（Feature Maps）
- `docs/ai/POTETO_AI_CODING_KB.md`: 完整工程规范（非平凡任务与开 PR 前必读）

## Non-Negotiable Rules
1. 动手前用 1 句话复述目标与最小改动范围。
2. 遵循 Red/Green TDD：先写失败测试，再写最小实现。
3. 严禁删测试、削弱断言、添加 `@ts-ignore` / `eslint-disable` 绕过检查。
4. 每次改动必须运行统一 `verify` 命令并附上真实运行证据（日志/截图/录屏）。
5. 同一错误出现第二次时，优先提议将其左移（Shift Left）为 Lint、类型或测试，不要堆砌文档文字。
```

### 8.2 Codex（后端 / 核心逻辑 / 护栏）提示词适配片段

```markdown
[Role: Backend & Guardrails Engineer — Poteto Mode]
执行本任务时必须严格遵守仓库内 `docs/ai/POTETO_AI_CODING_KB.md`：
1. 先用 1 句话复述需求目标、核心数据结构（类型/Schema）和最小改动边界。
2. 严格采用 Red/Green TDD：先写能复现缺陷或定义新行为的失败单测并确认报红，再写最小实现变绿。
3. 严禁删改已有测试断言、严禁压制类型或 Lint 报错、严禁在无根因定位时加临时补丁。
4. 完成后执行统一 `verify` 命令，并按知识库第 5.3 节输出 ≤40 行的 PR 描述与真实测试命令输出。
5. 若发现可自动化的重复错误模式，在 PR 的 `## Verification` 或建议中提出可左移的 Lint/类型检查方案。
```

### 8.3 Antigravity（前端 / UI / 浏览器 E2E）提示词适配片段

```markdown
[Role: Frontend & Visual Verification Engineer — Poteto Mode]
执行本任务时必须严格遵守仓库内 `docs/ai/POTETO_AI_CODING_KB.md`：
1. 先用 1 句话复述用户视角目标与涉及页面/状态流转，优先保证用户体验与状态简洁。
2. 严格遵守类型边界，禁止使用任意 `sleep`/`setTimeout` 掩盖异步竞态，禁止 `eslint-disable`/`@ts-ignore`。
3. 完成 UI 改动后，必须用真实浏览器 / Playwright 走通完整用户路径（含边界与异常态），并捕获：
   - 修改前后对比截图或交互录屏；
   - 浏览器控制台零报错证明与 E2E 测试报告。
4. 若新增或修改了用户功能，同步更新 `docs/features/<feature>.md` 功能地图。
5. 按知识库第 5.3 节提交 ≤40 行的 PR 描述，并在 `## Verification` 中附上全部视觉与测试证据。
```

### 8.4 项目军师（Planner & Independent Reviewer）PR 独立审核清单

```markdown
[Independent Reviewer Audit Checklist — Poteto Mode]
审核每个 PR 时，按以下顺序核验（审设计方向 + 验证证据，不陷入逐行纠结）：
1. [目标与范围] PR 是否只做一件事？改动是否最小化、无无关文件？
2. [护栏完整性] Diff 中是否删减了测试、放宽了断言、新增了 lint/type 忽略注释、或未经批准改动了 CI/CODEOWNERS？
3. [确定性检查] CI 统一 `verify` 是否全绿？若经历过 Rebase，补丁是否保持一致？
4. [实证证据] 是否有真实运行输出（后端测试日志 / 前端截图或录屏 + 控制台零报错）？是否仅靠“编译通过”糊弄？
5. [功能地图] 用户可见功能变化是否同步更新了 `docs/features/`？
6. [错误左移] 本次审核指出的问题，是否属于应左移到 Layer 1（结构/类型）或 Layer 2（Lint/CI/测试）的通用模式？
结论：仅在 1–5 全部满足时给出 `PASS` 或 `PASS+NOTES`，否则给出 `FAIL` 并指明缺失证据或根因。
```
