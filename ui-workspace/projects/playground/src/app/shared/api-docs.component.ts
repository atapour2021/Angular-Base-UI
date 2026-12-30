import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiAlertComponent, UiTableColumn, UiTableComponent } from '@angular-base-ui/core';

export interface ApiPropRow extends Record<string, unknown> {
  name: string;
  type: string;
  defaultVal: string;
  description: string;
}

@Component({
  selector: 'pg-api-docs',
  imports: [UiTableComponent, UiAlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pg-api-docs">
      @if (inputs().length > 0) {
        <h3 class="pg-section-title">Inputs</h3>
        <ui-table [data]="inputs()" [columns]="columns" rowKey="name" [stickyHeader]="false" />
      }
      @if (outputs().length > 0) {
        <h3 class="pg-section-title">Outputs</h3>
        <ui-table [data]="outputs()" [columns]="columns" rowKey="name" [stickyHeader]="false" />
      }
      @if (a11yNotes()) {
        <h3 class="pg-section-title">Accessibility</h3>
        <ui-alert severity="info" title="WCAG 2.2 AA Notes">
          {{ a11yNotes() }}
        </ui-alert>
      }
    </div>
  `,
  styles: `
    .pg-api-docs {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-4);
    }
    .pg-section-title {
      margin: var(--ui-space-2) 0 0;
      font-size: var(--ui-text-base);
      font-weight: 600;
    }
  `,
})
export class PgApiDocsComponent {
  readonly inputs = input<ApiPropRow[]>([]);
  readonly outputs = input<ApiPropRow[]>([]);
  readonly a11yNotes = input<string>('');

  readonly columns: UiTableColumn<ApiPropRow>[] = [
    { key: 'name', header: 'Name' },
    { key: 'type', header: 'Type' },
    { key: 'defaultVal', header: 'Default' },
    { key: 'description', header: 'Description' },
  ];
}
