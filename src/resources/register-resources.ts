import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const ANGULAR_22_GUIDE = `# Angular 22 Best Practices Reference

1. **Change Detection**: \`ChangeDetectionStrategy.OnPush\` is the default in Angular 22 (legacy check-always is \`ChangeDetectionStrategy.Eager\`). Pair OnPush with Signals for fine-grained, zoneless-ready updates.
2. **Signals & Reactivity**: Use \`signal()\`, \`computed()\`, \`input()\`, \`output()\`, and \`model()\`. Use \`resource()\` and \`httpResource()\` for declarative async data fetching.
3. **Control Flow**: Prefer built-in \`@if\`, \`@else\`, \`@for (...; track item.id)\`, \`@switch\`, and \`@defer\` over structural directives.
4. **Dependency Injection**: Prefer \`inject()\` over constructor parameter injection, and use \`@Injectable({ providedIn: 'root' })\` or \`@Service()\`.
5. **Forms**: Use Signal Forms (\`@angular/forms/signals\`) for declarative signal-first forms or \`NonNullableFormBuilder\` for typed reactive forms.
6. **SSR & Hydration**: Wrap direct DOM access in \`afterNextRender()\` / \`afterEveryRender()\`.
`;

export function registerResources(server: McpServer): void {
  server.registerResource(
    "angular-22-best-practices",
    "angular://guides/angular-22-best-practices",
    {
      title: "Angular 22 Best Practices Guide",
      description: "Quick reference for Angular 22 signals, zoneless, OnPush default, forms, and SSR.",
      mimeType: "text/markdown",
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: "text/markdown",
          text: ANGULAR_22_GUIDE,
        },
      ],
    })
  );
}
