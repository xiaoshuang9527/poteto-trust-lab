import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const requireFrontend = createRequire(new URL("../frontend/package.json", import.meta.url));
const ts = requireFrontend("typescript");
const forbidden = new Set(["setTimeout", "sleep", "waitForTimeout"]);
const root = "frontend/src";
const files = readdirSync(root, { recursive: true })
  .filter((file) => /\.[cm]?[jt]sx?$/.test(file))
  .map((file) => join(root, file))
  .sort();
const program = ts.createProgram(files, { allowJs: true, target: ts.ScriptTarget.Latest });
const checker = program.getTypeChecker();

function referenceTarget(node) {
  const { parent } = node;
  if (ts.isBindingElement(parent) || ts.isImportSpecifier(parent)) return parent.name;
  if (ts.isComputedPropertyName(parent) && ts.isBindingElement(parent.parent)) {
    return parent.parent.name;
  }
  if (ts.isElementAccessExpression(parent) && parent.argumentExpression === node) return parent;
  if (ts.isIdentifier(node) && (ts.isPropertyAccessExpression(parent) || parent.name !== node)) {
    return node;
  }
}

function isWaitReference(node) {
  if (!ts.isIdentifier(node) && !ts.isStringLiteralLike(node)) return false;
  if (!forbidden.has(node.text)) return false;
  const target = referenceTarget(node);
  if (!target) return false;
  // Ignore data fields such as scores.sleep, but still check untyped JavaScript.
  const type = checker.getTypeAtLocation(target).getNonNullableType();
  return (type.flags & ts.TypeFlags.Any) !== 0 || type.getCallSignatures().length > 0;
}

for (const path of files) {
  const source = program.getSourceFile(path);

  function visit(node) {
    if (isWaitReference(node)) {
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
