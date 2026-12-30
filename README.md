# Angular 22 MCP Server

A production-ready **Model Context Protocol (MCP)** server built with TypeScript and `@modelcontextprotocol/sdk` that exposes **Angular 22** project analysis, code generation, reactivity/forms scaffolding, routing/DI inspection, Angular Material 3 guidance, CLI execution, modernization, and quality auditing to AI agents.

## Features

- **Project Analysis & Config Inspection**: Inspect `package.json`, `angular.json`, `tsconfig.json`, Angular 22 readiness, `OnPush` default / zoneless setup, standalone bootstrapping, and SSR configuration.
- **Angular 22 Code Generation**: Generate standalone components (`input()`, `output()`, `OnPush`), services (`@Injectable` or `@Service()`, `signal()`, `httpResource()`), directives (`host` metadata, `inject()`), and pure pipes with `dryRun` support.
- **Signals, RxJS & Forms**: Analyze Signal/Resource/RxJS usage and scaffold **Angular 22 Signal Forms** (`@angular/forms/signals`) or **Typed Reactive Forms** (`NonNullableFormBuilder`).
- **Routing, Lazy Loading & DI**: Audit `loadComponent` / `loadChildren`, functional guards, `@defer` blocks, `inject()` vs constructor DI, and `InjectionToken` usage.
- **Angular Material 3**: Inspect `@angular/material` / `@angular/cdk` setup and M3 theming (`mat.theme`), and scaffold standalone Material patterns (`dialog`, `table`, `form-field`, `sidenav`).
- **Build, Test, Lint & Diagnostics**: Safely execute allowlisted Angular/TypeScript commands (`ng build`, `ng test`, `vitest`, `ng lint`, `eslint`, `tsc --noEmit`).
- **Migration & Code Quality**: Scan for legacy `@Input`/`@Output`, `*ngIf`/`*ngFor`, `@HostBinding`, `standalone: false`, and preview/apply safe modernizations (`dryRun: true` by default).
- **Security & Sandboxing**: Strict `PathGuard` workspace boundary enforcement, symlink escape detection, protected `.git`/`node_modules` write blocking, Zod input validation, and `shell: false` command execution.

## Requirements

- **Node.js** `>= 22.0.0`
- **npm** `>= 10`

## Installation & Build

```bash
npm install
npm run typecheck
npm run build
npm test
```

## MCP Client Configuration

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "angular-22": {
      "command": "node",
      "args": ["D:/projects/angular-base-ui/dist/index.js", "D:/path/to/your/angular-app"],
      "env": {
        "ANGULAR_MCP_LOG_LEVEL": "info",
        "ANGULAR_MCP_TIMEOUT_MS": "120000"
      }
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "angular-22": {
      "command": "node",
      "args": ["D:/projects/angular-base-ui/dist/index.js", "${workspaceFolder}"]
    }
  }
}
```

### Development Mode (without pre-building)

```json
{
  "mcpServers": {
    "angular-22": {
      "command": "npx",
      "args": ["tsx", "D:/projects/angular-base-ui/src/index.ts", "D:/path/to/your/angular-app"]
    }
  }
}
```

## Environment Variables

| Variable | Description | Default |
| --- | --- | --- |
| `ANGULAR_MCP_WORKSPACE` | Default Angular workspace root | `process.cwd()` (or CLI arg 1) |
| `ANGULAR_MCP_ALLOWED_ROOTS` | Path-delimited list of allowed workspace roots | `[ANGULAR_MCP_WORKSPACE]` |
| `ANGULAR_MCP_TIMEOUT_MS` | Timeout for CLI commands in milliseconds | `120000` |
| `ANGULAR_MCP_ALLOW_COMMANDS` | Set to `false` to disable CLI execution tools | `true` |
| `ANGULAR_MCP_LOG_LEVEL` | `debug`, `info`, `warn`, or `error` (logged to `stderr`) | `info` |

## Available MCP Tools (19)

| Category | Tools |
| --- | --- |
| **Project & Config** | `analyze_angular_project`, `inspect_angular_config` |
| **Code Generation** | `generate_component`, `generate_service`, `generate_directive`, `generate_pipe` |
| **Signals, RxJS & Forms** | `analyze_reactivity_patterns`, `scaffold_reactive_form` |
| **Routing & DI** | `analyze_routing_and_lazy_loading`, `analyze_dependency_injection` |
| **Angular Material** | `analyze_material_setup`, `generate_material_component` |
| **CLI & Diagnostics** | `run_angular_build`, `run_angular_tests`, `run_angular_lint`, `run_angular_diagnostics` |
| **Migration** | `analyze_modernization_opportunities`, `modernize_angular_code` |
| **Quality & Performance** | `analyze_code_quality_and_performance` |

## Available MCP Resources

- `angular://guides/angular-22-best-practices` — Quick reference for Angular 22 standards (`OnPush` default, Signals, `httpResource`, Signal Forms, `@defer`, `afterNextRender`).

## Example MCP Interactions

### 1. Analyze an Angular 22 Project

**Request (`tools/call`)**:
```json
{
  "name": "analyze_angular_project",
  "arguments": {}
}
```

### 2. Generate a Standalone Component (Dry Run)

**Request (`tools/call`)**:
```json
{
  "name": "generate_component",
  "arguments": {
    "name": "user-card",
    "targetDir": "src/app/components",
    "inputs": [{ "name": "userId", "type": "string", "required": true }],
    "outputs": [{ "name": "selected", "type": "string" }],
    "dryRun": true
  }
}
```

### 3. Scaffold an Angular 22 Signal Form

**Request (`tools/call`)**:
```json
{
  "name": "scaffold_reactive_form",
  "arguments": {
    "name": "checkout",
    "mode": "signal-form",
    "fields": [
      { "name": "email", "type": "string", "required": true },
      { "name": "quantity", "type": "number", "required": true }
    ]
  }
}
```
