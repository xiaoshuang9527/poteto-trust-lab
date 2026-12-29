import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const requireFrontend = createRequire(new URL("../frontend/package.json", import.meta.url));
const ts = requireFrontend("typescript");
const forbidden = new Set(["setTimeout", "sleep", "waitForTimeout"]);
const root = "frontend/src";

function isWaitReference(node) {
  const { parent } = node;
  if (ts.isIdentifier(node)) {
    return ts.isPropertyAccessExpression(parent) || parent.name !== node;
  }
  return ts.isStringLiteralLike(node) && ts.isElementAccessExpression(parent)
    && parent.argumentExpression === node;
}

for (const file of readdirSync(root, { recursive: true }).sort()) {
  if (!/\.[cm]?[jt]sx?$/.test(file)) continue;
  const path = join(root, file);
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);

  function visit(node) {
    if (forbidden.has(node.text) && isWaitReference(node)) {
      const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
      console.error(
        `${path}:${line + 1}:${character + 1} 禁止使用 ${node.text}，请等待状态或事件，不要固定延时。`,
      );
      process.exitCode = 1;
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
}
