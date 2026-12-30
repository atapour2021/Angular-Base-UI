import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SecurityError } from "../src/core/errors.js";
import { PathGuard } from "../src/core/path-guard.js";

describe("PathGuard", () => {
  let tmpRoot: string;
  let guard: PathGuard;

  beforeEach(async () => {
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "ng22-guard-"));
    guard = new PathGuard([tmpRoot]);
  });

  afterEach(async () => {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  });

  it("resolves valid relative paths inside workspace root", async () => {
    const resolved = await guard.resolveSafe("src/app/app.component.ts");
    expect(resolved).toBe(path.join(tmpRoot, "src", "app", "app.component.ts"));
  });

  it("blocks path traversal outside workspace root", async () => {
    await expect(guard.resolveSafe("../../etc/passwd")).rejects.toThrow(SecurityError);
  });

  it("blocks null bytes in path", async () => {
    await expect(guard.resolveSafe("src/app\0.ts")).rejects.toThrow(SecurityError);
  });

  it("blocks writes inside .git or node_modules", async () => {
    await expect(guard.resolveSafe(".git/config", { forWrite: true })).rejects.toThrow(
      SecurityError
    );
    await expect(
      guard.resolveSafe("node_modules/pkg/index.js", { forWrite: true })
    ).rejects.toThrow(SecurityError);
  });
});
