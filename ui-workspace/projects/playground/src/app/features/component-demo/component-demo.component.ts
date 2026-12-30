import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  UiAccordionComponent,
  UiAlertComponent,
  UiAutocompleteComponent,
  UiAvatarComponent,
  UiBadgeComponent,
  UiBreadcrumbComponent,
  UiButtonComponent,
  UiCardComponent,
  UiCascadingSelectComponent,
  UiCheckboxComponent,
  UiChipComponent,
  UiColorPickerComponent,
  UiConfirmDialogComponent,
  UiContainerComponent,
  UiContextMenuComponent,
  UiCopyButtonComponent,
  UiDataGridComponent,
  UiDatePickerComponent,
  UiDateTimePickerComponent,
  UiDescriptionListComponent,
  UiDialogComponent,
  UiDividerComponent,
  UiDrawerComponent,
  UiDropdownMenuComponent,
  UiEmptyStateComponent,
  UiFileUploadComponent,
  UiFlexComponent,
  UiFormFieldComponent,
  UiGridComponent,
  UiIconButtonComponent,
  UiImageViewerComponent,
  UiInputComponent,
  UiInputGroupComponent,
  UiLinkComponent,
  UiListComponent,
  UiLoadingOverlayComponent,
  UiMenuComponent,
  UiModalComponent,
  UiMultiSelectComponent,
  UiMultiTreeSelectComponent,
  UiNavbarComponent,
  UiNumberInputComponent,
  UiOption,
  UiPaginationComponent,
  UiPanelComponent,
  UiPasswordInputComponent,
  UiPopoverComponent,
  UiProgressComponent,
  UiRadioGroupComponent,
  UiRangeSliderComponent,
  UiRatingComponent,
  UiScrollContainerComponent,
  UiSelectComponent,
  UiSidebarComponent,
  UiSize,
  UiSkeletonComponent,
  UiSliderComponent,
  UiSpinnerComponent,
  UiSplitterComponent,
  UiStepperComponent,
  UiSwitchComponent,
  UiTableColumn,
  UiTableComponent,
  UiTabsComponent,
  UiTextareaComponent,
  UiTimePickerComponent,
  UiToastService,
  UiTooltipDirective,
  UiTreeNode,
  UiTreeSelectComponent,
  UiTreeTableComponent,
  UiVariant,
  UiVirtualScrollComponent,
} from '@angular-base-ui/core';
import { PgApiDocsComponent } from '../../shared/api-docs.component';
import { PgCodePlaygroundComponent } from '../../shared/code-playground.component';
import { COMPONENT_CATALOG } from '../../shared/component-catalog';

interface DemoUser extends Record<string, unknown> {
  id: number;
  name: string;
  role: string;
  status: string;
}

@Component({
  selector: 'pg-component-demo',
  imports: [
    FormsModule,
    PgCodePlaygroundComponent,
    PgApiDocsComponent,
    UiFormFieldComponent,
    UiInputComponent,
    UiInputGroupComponent,
    UiNumberInputComponent,
    UiPasswordInputComponent,
    UiTextareaComponent,
    UiCheckboxComponent,
    UiRadioGroupComponent,
    UiSwitchComponent,
    UiDatePickerComponent,
    UiTimePickerComponent,
    UiDateTimePickerComponent,
    UiFileUploadComponent,
    UiSelectComponent,
    UiMultiSelectComponent,
    UiTreeSelectComponent,
    UiMultiTreeSelectComponent,
    UiAutocompleteComponent,
    UiCascadingSelectComponent,
    UiTableComponent,
    UiTreeTableComponent,
    UiDataGridComponent,
    UiListComponent,
    UiDescriptionListComponent,
    UiEmptyStateComponent,
    UiSkeletonComponent,
    UiSpinnerComponent,
    UiProgressComponent,
    UiBadgeComponent,
    UiChipComponent,
    UiAvatarComponent,
    UiTooltipDirective,
    UiDividerComponent,
    UiButtonComponent,
    UiIconButtonComponent,
    UiLinkComponent,
    UiBreadcrumbComponent,
    UiTabsComponent,
    UiPaginationComponent,
    UiMenuComponent,
    UiDropdownMenuComponent,
    UiContextMenuComponent,
    UiSidebarComponent,
    UiAccordionComponent,
    UiStepperComponent,
    UiNavbarComponent,
    UiDialogComponent,
    UiModalComponent,
    UiConfirmDialogComponent,
    UiDrawerComponent,
    UiPopoverComponent,
    UiAlertComponent,
    UiLoadingOverlayComponent,
    UiContainerComponent,
    UiCardComponent,
    UiPanelComponent,
    UiGridComponent,
    UiFlexComponent,
    UiSplitterComponent,
    UiScrollContainerComponent,
    UiVirtualScrollComponent,
    UiRatingComponent,
    UiColorPickerComponent,
    UiSliderComponent,
    UiRangeSliderComponent,
    UiImageViewerComponent,
    UiCopyButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (doc(); as item) {
      <section class="pg-demo-page">
        <header class="pg-demo-header">
          <div>
            <ui-badge severity="info">{{ item.category }}</ui-badge>
            <h1 class="pg-demo-title">{{ item.name }}</h1>
            <p class="pg-demo-desc">{{ item.description }}</p>
          </div>
          <div class="pg-demo-toggles">
            <ui-checkbox [(value)]="demoDisabled" label="Disabled" />
            <ui-checkbox [(value)]="demoReadonly" label="Readonly" />
            <ui-select
              [options]="sizeOptions"
              [(value)]="demoSize"
              [searchable]="false"
              [clearable]="false"
            />
          </div>
        </header>

        <ui-card title="Live Interactive Demo" [elevated]="true">
          <div class="pg-demo-stage">
            @switch (item.id) {
              @case ('input') {
                <ui-input type="search" [(value)]="textVal" [size]="demoSize()" [disabled]="demoDisabled()" [readonly]="demoReadonly()" placeholder="Search or type..." />
              }
              @case ('number-input') {
                <ui-number-input [(value)]="numVal" [min]="0" [max]="100" [size]="demoSize()" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('password-input') {
                <ui-password-input [(value)]="passwordVal" [size]="demoSize()" [disabled]="demoDisabled()" [readonly]="demoReadonly()" placeholder="Enter secret" />
              }
              @case ('textarea') {
                <ui-textarea [(value)]="bioVal" [maxLength]="160" [disabled]="demoDisabled()" [readonly]="demoReadonly()" placeholder="Write something..." />
              }
              @case ('checkbox') {
                <ui-checkbox [(value)]="checkVal" [disabled]="demoDisabled()" label="Accept terms of service" />
              }
              @case ('radio-group') {
                <ui-radio-group [options]="planOptions" [(value)]="planVal" orientation="horizontal" [disabled]="demoDisabled()" />
              }
              @case ('switch') {
                <ui-switch [(value)]="switchVal" [disabled]="demoDisabled()" label="Enable real-time updates" />
              }
              @case ('date-picker') {
                <ui-date-picker [(value)]="dateVal" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('time-picker') {
                <ui-time-picker [(value)]="timeVal" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('date-time-picker') {
                <ui-date-time-picker [(value)]="dateTimeVal" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('file-upload') {
                <ui-file-upload [multiple]="true" [(value)]="uploadedFiles" [disabled]="demoDisabled()" />
              }
              @case ('form-field') {
                <ui-form-field label="Username" [required]="true" [error]="textVal().length < 2 ? 'Minimum 2 characters' : ''" hint="Public handle">
                  <ui-input [(value)]="textVal" [invalid]="textVal().length < 2" [disabled]="demoDisabled()" />
                </ui-form-field>
              }
              @case ('input-group') {
                <ui-input-group prefix="https://" suffix=".dev" [size]="demoSize()">
                  <ui-input [(value)]="domainVal" [disabled]="demoDisabled()" />
                </ui-input-group>
              }
              @case ('select') {
                <ui-select [options]="frameworkOptions" [(value)]="selectedFramework" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('multi-select') {
                <ui-multi-select [options]="frameworkOptions" [(value)]="selectedFrameworks" [disabled]="demoDisabled()" [readonly]="demoReadonly()" />
              }
              @case ('tree-select') {
                <ui-tree-select [nodes]="treeNodes" [(value)]="selectedTreeId" [disabled]="demoDisabled()" />
              }
              @case ('multi-tree-select') {
                <ui-multi-tree-select [nodes]="treeNodes" [(value)]="selectedTreeIds" [disabled]="demoDisabled()" />
              }
              @case ('autocomplete') {
                <ui-autocomplete [options]="frameworkOptions" [(value)]="autoQuery" [disabled]="demoDisabled()" />
              }
              @case ('cascading-select') {
                <ui-cascading-select [nodes]="treeNodes" [(value)]="cascadePath" [disabled]="demoDisabled()" />
              }
              @case ('table') {
                <ui-table [data]="tableUsers" [columns]="tableColumns" [searchable]="true" [paginated]="true" [pageSize]="3" selectionMode="multiple" [resizable]="true" [columnVisibilityToggle]="true" />
              }
              @case ('tree-table') {
                <ui-tree-table [nodes]="treeNodes" [columns]="treeTableCols" selectionMode="single" />
              }
              @case ('data-grid') {
                <ui-data-grid [items]="['Signals', 'OnPush', 'Zoneless', 'APF']" minColumnWidth="160px" />
              }
              @case ('list') {
                <ui-list [items]="['Signals', 'OnPush Default', 'Zero Third-Party UI']" />
              }
              @case ('description-list') {
                <ui-description-list layout="horizontal" [items]="[{ term: 'Framework', description: 'Angular 22' }, { term: 'Accessibility', description: 'WCAG 2.2 AA' }]" />
              }
              @case ('empty-state') {
                <ui-empty-state title="Nothing queued" description="All tasks completed." />
              }
              @case ('skeleton') {
                <ui-skeleton width="70%" height="1.25rem" />
                <ui-skeleton width="45%" height="1.25rem" />
              }
              @case ('spinner') {
                <ui-flex>
                  <ui-spinner size="sm" />
                  <ui-spinner size="md" />
                  <ui-spinner size="lg" />
                </ui-flex>
              }
              @case ('progress') {
                <ui-progress [value]="68" />
                <ui-progress [indeterminate]="true" />
              }
              @case ('badge') {
                <ui-flex>
                  <ui-badge severity="info">Info</ui-badge>
                  <ui-badge severity="success">Success</ui-badge>
                  <ui-badge severity="warning">Warning</ui-badge>
                  <ui-badge severity="danger">Danger</ui-badge>
                </ui-flex>
              }
              @case ('chip') {
                <ui-flex>
                  <ui-chip [selected]="true">Selected</ui-chip>
                  <ui-chip [removable]="true">Removable</ui-chip>
                </ui-flex>
              }
              @case ('avatar') {
                <ui-flex>
                  <ui-avatar name="Ada Lovelace" size="sm" />
                  <ui-avatar name="Alan Turing" size="md" />
                  <ui-avatar name="Grace Hopper" size="lg" />
                </ui-flex>
              }
              @case ('tooltip') {
                <ui-button variant="outline" uiTooltip="Native tooltip directive">Hover or Focus Me</ui-button>
              }
              @case ('divider') {
                <div>Above divider</div>
                <ui-divider />
                <div>Below divider</div>
              }
              @case ('button') {
                <ui-flex>
                  @for (v of variants; track v) {
                    <ui-button [variant]="v" [size]="demoSize()" [disabled]="demoDisabled()">{{ v }}</ui-button>
                  }
                  <ui-button variant="primary" [loading]="true">Loading</ui-button>
                </ui-flex>
              }
              @case ('icon-button') {
                <ui-flex>
                  <ui-icon-button ariaLabel="Star" variant="primary" [size]="demoSize()" [disabled]="demoDisabled()">★</ui-icon-button>
                  <ui-icon-button ariaLabel="Settings" variant="outline" [size]="demoSize()" [disabled]="demoDisabled()">⚙</ui-icon-button>
                </ui-flex>
              }
              @case ('link') {
                <ui-link href="https://angular.dev" [external]="true">Open Angular Documentation</ui-link>
              }
              @case ('breadcrumb') {
                <ui-breadcrumb [items]="[{ label: 'Home', href: '#' }, { label: 'Components', href: '#' }, { label: 'Current' }]" />
              }
              @case ('tabs') {
                <ui-tabs [tabs]="[{ id: 'one', label: 'Overview' }, { id: 'two', label: 'Specs' }]" [(activeTab)]="demoTab">
                  <p>Active tab: {{ demoTab() }}</p>
                </ui-tabs>
              }
              @case ('pagination') {
                <ui-pagination [totalItems]="50" [pageSize]="10" [(page)]="demoPage" />
              }
              @case ('menu') {
                <ui-menu [items]="[{ id: 'edit', label: 'Edit' }, { id: 'dup', label: 'Duplicate' }, { id: 'del', label: 'Delete', danger: true }]" />
              }
              @case ('dropdown-menu') {
                <ui-dropdown-menu label="Actions" [items]="[{ id: 'edit', label: 'Edit' }, { id: 'del', label: 'Delete', danger: true }]" />
              }
              @case ('context-menu') {
                <ui-context-menu [items]="[{ id: 'copy', label: 'Copy' }, { id: 'paste', label: 'Paste' }]">
                  <ui-card title="Right-click inside this card">Context menu area</ui-card>
                </ui-context-menu>
              }
              @case ('sidebar') {
                <div style="height: 140px; border: 1px solid var(--ui-border);">
                  <ui-sidebar width="200px"><div style="padding: 12px;">Sidebar Content</div></ui-sidebar>
                </div>
              }
              @case ('accordion') {
                <ui-accordion [items]="[{ id: 'a1', title: 'Zero Dependencies', content: 'Pure HTML, CSS tokens, and Angular 22.' }, { id: 'a2', title: 'Accessible', content: 'WCAG 2.2 AA compliant.' }]" />
              }
              @case ('stepper') {
                <ui-stepper [steps]="[{ id: 's1', label: 'Install' }, { id: 's2', label: 'Configure' }, { id: 's3', label: 'Build' }]" [(activeIndex)]="demoStep" />
              }
              @case ('navbar') {
                <ui-navbar>
                  <strong uiNavbarBrand>Brand</strong>
                  <span>Nav Link</span>
                  <ui-button uiNavbarActions size="sm">Action</ui-button>
                </ui-navbar>
              }
              @case ('toast') {
                <ui-button (click)="toast.show('Saved!', { description: 'Settings updated.', severity: 'success' })">Trigger Toast</ui-button>
              }
              @case ('dialog') {
                <ui-button (click)="dialogOpen.set(true)">Open Dialog</ui-button>
                <ui-dialog [(open)]="dialogOpen" title="Accessible Dialog">Focus is trapped inside until closed.</ui-dialog>
              }
              @case ('modal') {
                <ui-button (click)="modalOpen.set(true)">Open Modal</ui-button>
                <ui-modal [(open)]="modalOpen" title="Explicit Modal">Backdrop click is disabled on Modal.</ui-modal>
              }
              @case ('confirm-dialog') {
                <ui-button variant="danger" (click)="confirmOpen.set(true)">Delete Item</ui-button>
                <ui-confirm-dialog [(open)]="confirmOpen" [destructive]="true" message="Are you sure you want to delete this?" />
              }
              @case ('drawer') {
                <ui-button (click)="drawerOpen.set(true)">Open Drawer</ui-button>
                <ui-drawer [(open)]="drawerOpen" title="Inspector Drawer">Slide-over drawer panel.</ui-drawer>
              }
              @case ('popover') {
                <ui-popover triggerLabel="Toggle Popover">Floating popover content</ui-popover>
              }
              @case ('alert') {
                <ui-alert severity="success" title="Success" [dismissible]="true">Operation completed cleanly.</ui-alert>
              }
              @case ('loading-overlay') {
                <ui-loading-overlay [loading]="overlayLoading()">
                  <ui-card title="Overlay Target">
                    <ui-button variant="secondary" (click)="overlayLoading.set(!overlayLoading())">Toggle Loading</ui-button>
                  </ui-card>
                </ui-loading-overlay>
              }
              @case ('container') {
                <ui-container maxWidth="600px"><ui-card title="Centered Container">Max-width 600px</ui-card></ui-container>
              }
              @case ('grid') {
                <ui-grid [columns]="3">
                  <ui-card title="Col 1">Item 1</ui-card>
                  <ui-card title="Col 2">Item 2</ui-card>
                  <ui-card title="Col 3">Item 3</ui-card>
                </ui-grid>
              }
              @case ('flex') {
                <ui-flex justify="space-between">
                  <ui-badge>Start</ui-badge>
                  <ui-badge severity="success">End</ui-badge>
                </ui-flex>
              }
              @case ('card') {
                <ui-card title="Elevated Card" subtitle="With subtitle" [elevated]="true">Card body content</ui-card>
              }
              @case ('panel') {
                <ui-panel title="Collapsible Panel" [collapsible]="true">Panel body content</ui-panel>
              }
              @case ('splitter') {
                <ui-splitter>
                  <div uiSplitterStart>Left Pane</div>
                  <div uiSplitterEnd>Right Pane</div>
                </ui-splitter>
              }
              @case ('scroll-container') {
                <ui-scroll-container maxHeight="120px">
                  @for (row of virtualItems.slice(0, 12); track row) {
                    <div>{{ row }}</div>
                  }
                </ui-scroll-container>
              }
              @case ('virtual-scroll') {
                <ui-virtual-scroll [items]="virtualItems" [itemHeight]="36" [viewportHeight]="180" />
              }
              @case ('rating') {
                <ui-rating [(value)]="ratingVal" [disabled]="demoDisabled()" />
              }
              @case ('color-picker') {
                <ui-color-picker [(value)]="colorVal" [disabled]="demoDisabled()" />
              }
              @case ('slider') {
                <ui-slider [(value)]="sliderVal" [disabled]="demoDisabled()" />
              }
              @case ('range-slider') {
                <ui-range-slider [(range)]="rangeVal" [disabled]="demoDisabled()" />
              }
              @case ('image-viewer') {
                <ui-image-viewer src="favicon.ico" alt="Angular Base UI Icon" />
              }
              @case ('copy-button') {
                <ui-copy-button text="npm install @angular-base-ui/core" />
              }
            }
          </div>
        </ui-card>

        <pg-code-playground
          [htmlCode]="item.htmlCode"
          [tsCode]="item.tsCode"
          [cssCode]="item.cssCode"
        />

        <pg-api-docs
          [inputs]="item.inputs"
          [outputs]="item.outputs"
          [a11yNotes]="item.a11yNotes"
        />
      </section>
    }
  `,
  styles: `
    .pg-demo-page {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-6);
    }
    .pg-demo-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--ui-space-4);
    }
    .pg-demo-title {
      margin: var(--ui-space-2) 0 var(--ui-space-1);
      font-size: var(--ui-text-2xl);
    }
    .pg-demo-desc {
      margin: 0;
      color: var(--ui-text-muted);
      font-size: var(--ui-text-sm);
    }
    .pg-demo-toggles {
      display: flex;
      align-items: center;
      gap: var(--ui-space-3);
    }
    .pg-demo-stage {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-4);
    }
  `,
})
export class ComponentDemoComponent {
  private readonly route = inject(ActivatedRoute);
  readonly toast = inject(UiToastService);

  private readonly paramId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? 'input')),
    { initialValue: 'input' }
  );

  readonly doc = computed(
    () => COMPONENT_CATALOG.find((c) => c.id === this.paramId()) ?? COMPONENT_CATALOG[0]
  );

  readonly demoDisabled = signal(false);
  readonly demoReadonly = signal(false);
  readonly demoSize = signal<UiSize>('md');
  readonly sizeOptions: UiOption<UiSize>[] = [
    { label: 'Small', value: 'sm' },
    { label: 'Medium', value: 'md' },
    { label: 'Large', value: 'lg' },
  ];
  readonly variants: UiVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];

  readonly textVal = signal('Ada Lovelace');
  readonly domainVal = signal('angular-base-ui');
  readonly passwordVal = signal('secret123');
  readonly numVal = signal<number | null>(5);
  readonly bioVal = signal('');
  readonly checkVal = signal(true);
  readonly switchVal = signal(false);
  readonly planVal = signal('pro');
  readonly planOptions: UiOption<string>[] = [
    { label: 'Starter', value: 'starter' },
    { label: 'Pro', value: 'pro' },
    { label: 'Enterprise', value: 'enterprise' },
  ];
  readonly dateVal = signal('2026-12-30');
  readonly timeVal = signal('09:30');
  readonly dateTimeVal = signal('2026-12-30T09:30');
  readonly uploadedFiles = signal<File[]>([]);

  readonly frameworkOptions: UiOption<string>[] = [
    { label: 'Angular 22', value: 'ng22', group: 'Core' },
    { label: 'Signals', value: 'signals', group: 'Reactivity' },
    { label: 'RxJS Interop', value: 'rxjs', group: 'Reactivity' },
    { label: 'Zoneless', value: 'zoneless', group: 'Performance' },
  ];
  readonly selectedFramework = signal<string | null>('ng22');
  readonly selectedFrameworks = signal<string[]>(['ng22', 'signals']);
  readonly autoQuery = signal('Angular');

  readonly treeNodes: UiTreeNode<Record<string, unknown>>[] = [
    {
      id: 'ui',
      label: 'Base UI',
      data: { type: 'Library' },
      children: [
        { id: 'forms', label: 'Form Controls', data: { type: 'Module' } },
        { id: 'tables', label: 'Data Tables', data: { type: 'Module' } },
      ],
    },
    { id: 'theme', label: 'Design Tokens', data: { type: 'CSS' } },
  ];
  readonly selectedTreeId = signal<string | null>('forms');
  readonly selectedTreeIds = signal<string[]>(['forms']);
  readonly cascadePath = signal<string[]>(['ui', 'forms']);

  readonly tableUsers: DemoUser[] = [
    { id: 1, name: 'Ada Lovelace', role: 'Architect', status: 'Active' },
    { id: 2, name: 'Alan Turing', role: 'Engineer', status: 'Active' },
    { id: 3, name: 'Grace Hopper', role: 'Lead', status: 'Active' },
    { id: 4, name: 'Margaret Hamilton', role: 'Director', status: 'Active' },
  ];
  readonly tableColumns: UiTableColumn<DemoUser>[] = [
    { key: 'name', header: 'Name', sortable: true, filterable: true },
    { key: 'role', header: 'Role', sortable: true, filterable: true },
    { key: 'status', header: 'Status', sortable: true },
  ];
  readonly treeTableCols = [
    { key: 'label', header: 'Node' },
    { key: 'type', header: 'Type' },
  ];

  readonly demoTab = signal('one');
  readonly demoStep = signal(1);
  readonly demoPage = signal(1);
  readonly dialogOpen = signal(false);
  readonly modalOpen = signal(false);
  readonly confirmOpen = signal(false);
  readonly drawerOpen = signal(false);
  readonly overlayLoading = signal(false);
  readonly virtualItems = Array.from({ length: 200 }, (_, i) => `Virtual Row #${i + 1}`);
  readonly ratingVal = signal(4);
  readonly sliderVal = signal(50);
  readonly rangeVal = signal({ start: 20, end: 75 });
  readonly colorVal = signal('#2563eb');
}
