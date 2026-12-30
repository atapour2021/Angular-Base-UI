import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CommandExecutor } from "../src/core/command-runner.js";
import { createAngularMcpServer } from "../src/server.js";

describe("Angular 22 MCP Server Integration", () => {
  let workspace: string;
  let client: Client;
  let closePair: () => Promise<void>;

  beforeEach(async () => {
    workspace = await fs.mkdtemp(path.join(os.tmpdir(), "ng22-mcp-"));
    await fs.writeFile(
      path.join(workspace, "package.json"),
      JSON.stringify({
        name: "mcp-test-app",
        dependencies: { "@angular/core": "^22.0.0" },
      }),
      "utf8"
    );

    const mockCommandRunner: CommandExecutor = {
      async run(binary, args, cwd) {
        return {
          command: binary,
          args,
          cwd,
          exitCode: 0,
          stdout: `Mocked ${binary} ${args.join(" ")} succeeded`,
          stderr: "",
          durationMs: 12,
          timedOut: false,
        };
      },
    };

    const { server } = createAngularMcpServer(
      { defaultWorkspaceRoot: workspace, allowedRoots: [workspace] },
      { commandRunner: mockCommandRunner }
    );

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: "test-client", version: "1.0.0" });

    await server.connect(serverTransport);
    await client.connect(clientTransport);

    closePair = async () => {
      await client.close();
      await server.close();
    };
  });

  afterEach(async () => {
    await closePair();
    await fs.rm(workspace, { recursive: true, force: true });
  });

  it("exposes all expected Angular 22 MCP tools and resources", async () => {
    const tools = await client.listTools();
    const names = tools.tools.map((t) => t.name);

    expect(names).toContain("analyze_angular_project");
    expect(names).toContain("generate_component");
    expect(names).toContain("scaffold_reactive_form");
    expect(names).toContain("run_angular_build");
    expect(names).toContain("modernize_angular_code");
    expect(names).toContain("analyze_code_quality_and_performance");
    expect(names.length).toBe(19);

    const resources = await client.listResources();
    expect(resources.resources.some((r) => r.uri === "angular://guides/angular-22-best-practices")).toBe(
      true
    );
  });

  it("executes tools over MCP and enforces path security", async () => {
    const analyzeRes = await client.callTool({
      name: "analyze_angular_project",
      arguments: {},
    });
    expect(analyzeRes.isError).toBeFalsy();
    const text = (analyzeRes.content as Array<{ type: string; text: string }>)[0].text;
    expect(JSON.parse(text).isAngular22OrNewer).toBe(true);

    const buildRes = await client.callTool({
      name: "run_angular_build",
      arguments: { configuration: "production" },
    });
    expect(buildRes.isError).toBeFalsy();
    const buildText = (buildRes.content as Array<{ type: string; text: string }>)[0].text;
    expect(JSON.parse(buildText).exitCode).toBe(0);

    const traversalRes = await client.callTool({
      name: "analyze_angular_project",
      arguments: { projectPath: "../../outside-workspace" },
    });
    expect(traversalRes.isError).toBe(true);
    const errText = (traversalRes.content as Array<{ type: string; text: string }>)[0].text;
    expect(errText).toContain("SECURITY_ERROR");
  });
});
