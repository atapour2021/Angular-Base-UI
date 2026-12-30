import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { UiCopyButtonComponent, UiTabItem, UiTabsComponent } from '@angular-base-ui/core';

@Component({
  selector: 'pg-code-playground',
  imports: [UiTabsComponent, UiCopyButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pg-code-box">
      <div class="pg-code-header">
        <ui-tabs [tabs]="tabs" [(activeTab)]="activeTab" />
        <ui-copy-button [text]="currentCode()" label="Copy code" />
      </div>
      <pre class="pg-code-pre"><code [innerHTML]="highlightedCode()"></code></pre>
    </div>
  `,
  styles: `
    .pg-code-box {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface-elevated);
      overflow: hidden;
    }
    .pg-code-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-2) var(--ui-space-3);
      border-bottom: 1px solid var(--ui-border);
      background: var(--ui-surface);
    }
    .pg-code-pre {
      margin: 0;
      padding: var(--ui-space-4);
      overflow-x: auto;
      font-family: var(--ui-font-mono);
      font-size: var(--ui-text-xs);
      line-height: 1.6;
      color: var(--ui-text);
    }
    :host ::ng-deep .pg-tok-kw {
      color: #c084fc;
      font-weight: 600;
    }
    :host ::ng-deep .pg-tok-str {
      color: #16a34a;
    }
    :host ::ng-deep .pg-tok-tag {
      color: #2563eb;
    }
  `,
})
export class PgCodePlaygroundComponent {
  readonly htmlCode = input<string>('');
  readonly tsCode = input<string>('');
  readonly cssCode = input<string>('');

  readonly activeTab = signal('html');
  readonly tabs: UiTabItem[] = [
    { id: 'html', label: 'HTML' },
    { id: 'ts', label: 'TypeScript' },
    { id: 'css', label: 'CSS' },
  ];

  readonly currentCode = computed(() => {
    switch (this.activeTab()) {
      case 'ts':
        return this.tsCode();
      case 'css':
        return this.cssCode();
      default:
        return this.htmlCode();
    }
  });

  readonly highlightedCode = computed(() => {
    const escaped = this.currentCode()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return escaped
      .replace(/(&lt;\/?[a-zA-Z0-9-]+)/g, '<span class="pg-tok-tag">$1</span>')
      .replace(/('[^']*'|"[^"]*")/g, '<span class="pg-tok-str">$1</span>')
      .replace(
        /\b(import|from|export|class|readonly|const|let|return|signal|computed)\b/g,
        '<span class="pg-tok-kw">$1</span>'
      );
  });
}
