# Feature Map: Home Smoke (`home-smoke`)

> 用户视角功能地图：覆盖 `poteto-trust-lab` 首页极简烟雾校验流程与确定性状态流转。

## 1. Sub-features

- **Initial Ready View (`idle`)**：首页加载后展示标题 `Poteto Trust Lab`、状态徽章 `Ready`、输入框 `Smoke check note`、主按钮 `Submit note`、次按钮 `Cancel` 与计数 `0`。
- **Note Submission (`submitted`)**：输入非空文本并提交后，自动去除首尾空白、清空输入框、更新最新状态文案并递增提交计数。
- **Empty / Whitespace Validation (`error`)**：提交空字符串或纯空白字符时，阻断提交并展示可访问错误提示（`role="alert"`），提交计数不变。
- **Cancel & Recovery (`cancelled` → `submitted`)**：点击 `Cancel` 清除当前草稿与错误提示并进入 `Cancelled` 状态，随后输入有效文本可恢复正常提交。

## 2. User POV Path

1. **初始加载**：用户打开首页 `http://127.0.0.1:4173/`，看到 `Poteto Trust Lab`、`Ready` 徽章、`No smoke note submitted yet.` 与 `Submissions: 0`。
2. **正常提交**：用户在 `Smoke check note` 输入 `"  Verify home smoke flow  "`，点击 `Submit note`，页面状态变为 `Saved`，最新状态展示 `Saved: Verify home smoke flow`，计数变为 `1`，输入框清空。
3. **异常校验**：用户不输入内容（或仅输入空格 `"     "`）直接点击 `Submit note`，状态变为 `Validation Error`，出现错误提示 `Please enter a non-empty note before submitting.`，计数不递增。
4. **取消与恢复**：用户在存在草稿或错误提示时点击 `Cancel`，输入框与错误提示被清空，状态变为 `Cancelled`（提示 `Draft cleared. Ready for next input.`）；再次输入有效内容并点击 `Submit note`，成功进入 `Saved` 并递增计数。

## 3. CLI / E2E Driver Commands

在仓库根目录执行以下命令复跑全部前端静态检查、构建与 Playwright 端到端测试：

```bash
# 仅跑首页烟雾测试（自动启动 Vite 开发服务器）
cd frontend && npm run test:e2e -- e2e/home-smoke.spec.ts

# 跑完整前端验证（typecheck + build + Playwright E2E）
cd frontend && npm run verify

# 查看 Playwright HTML 测试报告
cd frontend && npx playwright show-report
```

## 4. Expected Assertions & Edge Cases

| 场景 | 状态 (`data-state`) | 必须满足的断言 |
| --- | --- | --- |
| 初始加载 | `idle` | `h1` 为 `Poteto Trust Lab`；徽章为 `Ready`；结果为 `No smoke note submitted yet.`；计数为 `0`；`role="alert"` 隐藏 |
| 有效提交（含首尾空格） | `submitted` | 徽章为 `Saved`；结果去除首尾空格后为 `Saved: <trimmed>`；计数 `+1`；输入框值清空为 `""` |
| 空输入 / 纯空白提交（边界） | `error` | 徽章为 `Validation Error`；`role="alert"` 可见且文本为 `Please enter a non-empty note before submitting.`；计数不变 |
| 点击 `Cancel`（取消态） | `cancelled` | 徽章为 `Cancelled`；输入框清空；`role="alert"` 隐藏；结果为 `Draft cleared. Ready for next input.`；后续有效提交可正常转入 `submitted` |
| 运行时零报错（所有路径） | 全部状态 | 浏览器 `console.error` 数组为空 `[]`，`pageerror` 数组为空 `[]` |
