import { ApiPropRow } from './api-docs.component';

export type ComponentCategory =
  | 'Forms'
  | 'Selection'
  | 'Data Display'
  | 'Navigation'
  | 'Feedback'
  | 'Layout'
  | 'Other Components';

export interface ComponentDocEntry {
  id: string;
  name: string;
  category: ComponentCategory;
  description: string;
  htmlCode: string;
  tsCode: string;
  cssCode: string;
  inputs: ApiPropRow[];
  outputs: ApiPropRow[];
  a11yNotes: string;
}

export const CATEGORIES: ComponentCategory[] = [
  'Forms',
  'Selection',
  'Data Display',
  'Navigation',
  'Feedback',
  'Layout',
  'Other Components',
];

const DEFAULT_CSS = `:root {
  --ui-primary: #2563eb;
  --ui-radius: 8px;
}`;

function doc(
  id: string,
  name: string,
  category: ComponentCategory,
  description: string,
  htmlCode: string,
  tsCode: string,
  a11yNotes: string,
  inputs: ApiPropRow[] = [],
  outputs: ApiPropRow[] = []
): ComponentDocEntry {
  return {
    id,
    name,
    category,
    description,
    htmlCode,
    tsCode,
    cssCode: DEFAULT_CSS,
    inputs,
    outputs,
    a11yNotes,
  };
}

export const COMPONENT_CATALOG: ComponentDocEntry[] = [
  // 1. Forms
  doc(
    'input',
    'Text / Email / Search Input',
    'Forms',
    'Accessible native text, email, search, url, and tel input with ControlValueAccessor and optional search clear button.',
    `<ui-input type="search" [(value)]="query" placeholder="Search components..." />`,
    `import { UiInputComponent } from '@angular-base-ui/core';\nquery = signal('');`,
    'Supports aria-invalid, aria-label, disabled/readonly, and keyboard-accessible clear button.',
    [
      { name: 'type', type: "'text' | 'email' | 'search' | 'url' | 'tel'", defaultVal: "'text'", description: 'Input type' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultVal: "'md'", description: 'Size variant' },
      { name: 'disabled', type: 'boolean', defaultVal: 'false', description: 'Disables input' },
    ],
    [{ name: 'cleared', type: 'void', defaultVal: '-', description: 'Emitted when cleared' }]
  ),
  doc(
    'number-input',
    'Number Input',
    'Forms',
    'Numeric input with min/max/step bounds and accessible increment/decrement stepper buttons.',
    `<ui-number-input [(value)]="qty" [min]="0" [max]="100" [step]="1" />`,
    `import { UiNumberInputComponent } from '@angular-base-ui/core';\nqty = signal<number | null>(5);`,
    'Stepper buttons expose aria-label="Increment" and "Decrement".',
    [
      { name: 'min', type: 'number', defaultVal: 'undefined', description: 'Minimum value' },
      { name: 'max', type: 'number', defaultVal: 'undefined', description: 'Maximum value' },
      { name: 'step', type: 'number', defaultVal: '1', description: 'Step increment' },
    ]
  ),
  doc(
    'password-input',
    'Password Input',
    'Forms',
    'Password input with built-in visibility toggle and aria-pressed state.',
    `<ui-password-input [(value)]="secret" placeholder="Enter password" />`,
    `import { UiPasswordInputComponent } from '@angular-base-ui/core';\nsecret = signal('');`,
    'Visibility toggle button updates aria-label and aria-pressed dynamically.'
  ),
  doc(
    'textarea',
    'Textarea',
    'Forms',
    'Multi-line text input with optional character counter and validation state.',
    `<ui-textarea [(value)]="bio" [rows]="4" [maxLength]="160" placeholder="Bio..." />`,
    `import { UiTextareaComponent } from '@angular-base-ui/core';\nbio = signal('');`,
    'Character counter uses aria-live="polite".'
  ),
  doc(
    'checkbox',
    'Checkbox',
    'Forms',
    'Native checkbox control with indeterminate state and ControlValueAccessor.',
    `<ui-checkbox [(value)]="agreed" label="I accept the terms" />`,
    `import { UiCheckboxComponent } from '@angular-base-ui/core';\nagreed = signal(false);`,
    'Uses native <input type="checkbox"> with :focus-visible ring.'
  ),
  doc(
    'radio-group',
    'Radio Group',
    'Forms',
    'Horizontal or vertical radio button group with native arrow-key navigation.',
    `<ui-radio-group [options]="plans" [(value)]="plan" orientation="horizontal" />`,
    `import { UiRadioGroupComponent } from '@angular-base-ui/core';\nplan = signal('pro');`,
    'Uses role="radiogroup" and native <input type="radio"> elements.'
  ),
  doc(
    'switch',
    'Switch / Toggle',
    'Forms',
    'Accessible boolean toggle switch with role="switch" and aria-checked.',
    `<ui-switch [(value)]="enabled" label="Enable notifications" />`,
    `import { UiSwitchComponent } from '@angular-base-ui/core';\nenabled = signal(true);`,
    'Uses <button role="switch"> with aria-checked and aria-readonly.'
  ),
  doc(
    'date-picker',
    'Date Picker',
    'Forms',
    'Native browser date picker with min/max bounds and ControlValueAccessor.',
    `<ui-date-picker [(value)]="date" />`,
    `import { UiDatePickerComponent } from '@angular-base-ui/core';\ndate = signal('2026-12-30');`,
    'Preserves native OS keyboard and screen-reader calendar support.'
  ),
  doc(
    'time-picker',
    'Time Picker',
    'Forms',
    'Native time picker supporting min, max, and step intervals.',
    `<ui-time-picker [(value)]="time" />`,
    `import { UiTimePickerComponent } from '@angular-base-ui/core';\ntime = signal('09:30');`,
    'Uses native <input type="time"> with aria-invalid support.'
  ),
  doc(
    'date-time-picker',
    'Date-Time Picker',
    'Forms',
    'Combined date and time input using native datetime-local.',
    `<ui-date-time-picker [(value)]="dateTime" />`,
    `import { UiDateTimePickerComponent } from '@angular-base-ui/core';\ndateTime = signal('2026-12-30T09:30');`,
    'Uses native <input type="datetime-local">.'
  ),
  doc(
    'file-upload',
    'File Upload',
    'Forms',
    'Drag-and-drop and click-to-browse file uploader with file list and removal.',
    `<ui-file-upload [multiple]="true" [(value)]="files" />`,
    `import { UiFileUploadComponent } from '@angular-base-ui/core';\nfiles = signal<File[]>([]);`,
    'Keyboard-accessible label trigger and per-file remove buttons with aria-label.'
  ),
  doc(
    'form-field',
    'Form Field, Label & Validation',
    'Forms',
    'Wrapper providing accessible label, required indicator, hint, and live validation message.',
    `<ui-form-field label="Username" [required]="true" error="Username is required">\n  <ui-input [(value)]="username" [invalid]="true" />\n</ui-form-field>`,
    `import { UiFormFieldComponent, UiInputComponent } from '@angular-base-ui/core';`,
    'Renders validation errors with role="alert" and aria-live="polite".'
  ),
  doc(
    'input-group',
    'Input Group',
    'Forms',
    'Prefix and suffix addon container for inputs.',
    `<ui-input-group prefix="https://" suffix=".dev">\n  <ui-input [(value)]="domain" />\n</ui-input-group>`,
    `import { UiInputGroupComponent, UiInputComponent } from '@angular-base-ui/core';`,
    'Focus-within ring highlights the entire input group.'
  ),

  // 2. Selection
  doc(
    'select',
    'Single Select',
    'Selection',
    'Searchable single-select dropdown with keyboard navigation, clear button, and virtualized list.',
    `<ui-select [options]="frameworks" [(value)]="selected" [searchable]="true" />`,
    `import { UiSelectComponent } from '@angular-base-ui/core';\nselected = signal<string | null>('ng22');`,
    'Implements role="combobox", aria-expanded, ArrowUp/Down/Home/End/Enter/Escape.'
  ),
  doc(
    'multi-select',
    'Multi Select',
    'Selection',
    'Multi-select dropdown displaying removable chips and filterable checkbox options.',
    `<ui-multi-select [options]="frameworks" [(value)]="selectedMany" />`,
    `import { UiMultiSelectComponent } from '@angular-base-ui/core';\nselectedMany = signal(['ng22']);`,
    'Uses aria-multiselectable="true" and accessible chip remove buttons.'
  ),
  doc(
    'tree-select',
    'Tree Select',
    'Selection',
    'Hierarchical single-node selector with expand/collapse tree nodes.',
    `<ui-tree-select [nodes]="treeNodes" [(value)]="nodeId" />`,
    `import { UiTreeSelectComponent } from '@angular-base-ui/core';\nnodeId = signal<string | null>('forms');`,
    'Uses role="tree" and role="treeitem" with aria-selected.'
  ),
  doc(
    'multi-tree-select',
    'Multi Tree Select',
    'Selection',
    'Hierarchical multi-node selector with checkboxes.',
    `<ui-multi-tree-select [nodes]="treeNodes" [(value)]="nodeIds" />`,
    `import { UiMultiTreeSelectComponent } from '@angular-base-ui/core';\nnodeIds = signal(['forms']);`,
    'Uses role="tree" with aria-multiselectable="true".'
  ),
  doc(
    'autocomplete',
    'Autocomplete',
    'Selection',
    'Text combobox with live suggestion filtering and keyboard selection.',
    `<ui-autocomplete [options]="frameworks" [(value)]="query" />`,
    `import { UiAutocompleteComponent } from '@angular-base-ui/core';\nquery = signal('');`,
    'Uses role="combobox" and aria-autocomplete="list".'
  ),
  doc(
    'cascading-select',
    'Cascading Select',
    'Selection',
    'Multi-column hierarchical menu selector.',
    `<ui-cascading-select [nodes]="treeNodes" [(value)]="path" />`,
    `import { UiCascadingSelectComponent } from '@angular-base-ui/core';\npath = signal(['ui', 'forms']);`,
    'Uses role="menu" and role="menuitem" columns.'
  ),

  // 3. Data Display
  doc(
    'table',
    'Table',
    'Data Display',
    'Full-featured data table with sorting, global & column filtering, pagination, resizing, column visibility, selection, and virtual scroll.',
    `<ui-table [data]="users" [columns]="cols" [searchable]="true" [paginated]="true" selectionMode="multiple" [resizable]="true" [columnVisibilityToggle]="true" />`,
    `import { UiTableComponent } from '@angular-base-ui/core';`,
    'Uses role="grid" and aria-sort on sortable column headers.'
  ),
  doc(
    'tree-table',
    'Tree Table',
    'Data Display',
    'Hierarchical treegrid supporting expand/collapse, lazy loading, and selection.',
    `<ui-tree-table [nodes]="treeNodes" [columns]="treeCols" selectionMode="single" />`,
    `import { UiTreeTableComponent } from '@angular-base-ui/core';`,
    'Uses role="treegrid" and aria-expanded on parent nodes.'
  ),
  doc(
    'data-grid',
    'Data Grid',
    'Data Display',
    'Responsive CSS Grid layout for structured data cards.',
    `<ui-data-grid [items]="gridItems" minColumnWidth="200px" />`,
    `import { UiDataGridComponent } from '@angular-base-ui/core';`,
    'Responsive auto-fill CSS Grid without fixed breakpoints.'
  ),
  doc(
    'list',
    'Basic List',
    'Data Display',
    'Clean bordered or unbordered semantic list.',
    `<ui-list [items]="['Signals', 'OnPush Default', 'Zoneless']" />`,
    `import { UiListComponent } from '@angular-base-ui/core';`,
    'Uses semantic <ul> and <li> elements.'
  ),
  doc(
    'description-list',
    'Description List',
    'Data Display',
    'Key-value metadata list in vertical or horizontal layout.',
    `<ui-description-list layout="horizontal" [items]="[{ term: 'Version', description: '22.3.4' }]" />`,
    `import { UiDescriptionListComponent } from '@angular-base-ui/core';`,
    'Uses semantic <dl>, <dt>, and <dd> elements.'
  ),
  doc(
    'empty-state',
    'Empty State',
    'Data Display',
    'Placeholder view for empty lists, tables, or search results.',
    `<ui-empty-state title="No items" description="Create your first item to get started." />`,
    `import { UiEmptyStateComponent } from '@angular-base-ui/core';`,
    'Uses semantic heading and descriptive text.'
  ),
  doc(
    'skeleton',
    'Skeleton Loader',
    'Data Display',
    'Animated shimmer placeholder for loading content.',
    `<ui-skeleton width="80%" height="1.25rem" />`,
    `import { UiSkeletonComponent } from '@angular-base-ui/core';`,
    'Marked aria-hidden="true" so screen readers skip decorative placeholders.'
  ),
  doc(
    'spinner',
    'Spinner',
    'Data Display',
    'Lightweight CSS loading spinner in sm/md/lg sizes.',
    `<ui-spinner size="md" label="Loading..." />`,
    `import { UiSpinnerComponent } from '@angular-base-ui/core';`,
    'Uses role="status" with aria-label.'
  ),
  doc(
    'progress',
    'Progress Bar',
    'Data Display',
    'Determinate and indeterminate progress bar.',
    `<ui-progress [value]="68" [max]="100" />`,
    `import { UiProgressComponent } from '@angular-base-ui/core';`,
    'Uses role="progressbar" with aria-valuenow, aria-valuemin, and aria-valuemax.'
  ),
  doc(
    'badge',
    'Badge',
    'Data Display',
    'Semantic status pill badge.',
    `<ui-badge severity="success">Stable</ui-badge>`,
    `import { UiBadgeComponent } from '@angular-base-ui/core';`,
    'High-contrast semantic color tokens.'
  ),
  doc(
    'chip',
    'Chip / Tag',
    'Data Display',
    'Removable and selectable tag chip.',
    `<ui-chip [removable]="true" [selected]="true">Angular 22</ui-chip>`,
    `import { UiChipComponent } from '@angular-base-ui/core';`,
    'Remove button includes aria-label="Remove".'
  ),
  doc(
    'avatar',
    'Avatar',
    'Data Display',
    'User avatar supporting image src or automatic initials fallback.',
    `<ui-avatar name="Ada Lovelace" size="md" />`,
    `import { UiAvatarComponent } from '@angular-base-ui/core';`,
    'Provides alt text on images and aria-label on initials.'
  ),
  doc(
    'tooltip',
    'Tooltip',
    'Data Display',
    'Lightweight native hover/focus tooltip directive.',
    `<ui-button uiTooltip="Helpful tooltip text">Hover or Focus Me</ui-button>`,
    `import { UiTooltipDirective } from '@angular-base-ui/core';`,
    'Triggers on both mouseenter/mouseleave and focus/blur.'
  ),
  doc(
    'divider',
    'Divider',
    'Data Display',
    'Horizontal or vertical visual separator.',
    `<ui-divider orientation="horizontal" />`,
    `import { UiDividerComponent } from '@angular-base-ui/core';`,
    'Uses role="separator" and aria-orientation.'
  ),

  // 4. Navigation
  doc(
    'button',
    'Button',
    'Navigation',
    'Primary, secondary, outline, ghost, and danger buttons with sizes and loading state.',
    `<ui-button variant="primary" size="md">Save Changes</ui-button>`,
    `import { UiButtonComponent } from '@angular-base-ui/core';`,
    'Native <button> with :focus-visible outline and aria-busy during loading.'
  ),
  doc(
    'icon-button',
    'Icon Button',
    'Navigation',
    'Square icon-only button requiring an accessible ariaLabel.',
    `<ui-icon-button ariaLabel="Favorite" variant="outline">★</ui-icon-button>`,
    `import { UiIconButtonComponent } from '@angular-base-ui/core';`,
    'Requires ariaLabel input for screen-reader accessibility.'
  ),
  doc(
    'link',
    'Link',
    'Navigation',
    'Accessible anchor link with automatic rel="noopener noreferrer" for external URLs.',
    `<ui-link href="https://angular.dev" [external]="true">Angular Docs</ui-link>`,
    `import { UiLinkComponent } from '@angular-base-ui/core';`,
    'Native <a> element with :focus-visible styling.'
  ),
  doc(
    'breadcrumb',
    'Breadcrumb',
    'Navigation',
    'Hierarchical navigation trail with aria-current="page".',
    `<ui-breadcrumb [items]="[{ label: 'Home', href: '#' }, { label: 'Library' }]" />`,
    `import { UiBreadcrumbComponent } from '@angular-base-ui/core';`,
    'Wrapped in <nav aria-label="Breadcrumb"> with ordered list semantics.'
  ),
  doc(
    'tabs',
    'Tabs & Vertical Tabs',
    'Navigation',
    'Horizontal and vertical tab navigation.',
    `<ui-tabs [tabs]="tabs" [(activeTab)]="activeTab" orientation="horizontal" />`,
    `import { UiTabsComponent } from '@angular-base-ui/core';`,
    'Uses role="tablist", role="tab", aria-selected, and role="tabpanel".'
  ),
  doc(
    'pagination',
    'Pagination',
    'Navigation',
    'Page navigation bar with Previous/Next and active page indicator.',
    `<ui-pagination [totalItems]="50" [pageSize]="10" [(page)]="page" />`,
    `import { UiPaginationComponent } from '@angular-base-ui/core';`,
    'Active page button sets aria-current="page".'
  ),
  doc(
    'menu',
    'Menu',
    'Navigation',
    'Standalone menu list with disabled and danger items.',
    `<ui-menu [items]="menuItems" />`,
    `import { UiMenuComponent } from '@angular-base-ui/core';`,
    'Uses role="menu" and role="menuitem".'
  ),
  doc(
    'dropdown-menu',
    'Dropdown Menu',
    'Navigation',
    'Trigger button opening an accessible dropdown menu.',
    `<ui-dropdown-menu label="Actions" [items]="menuItems" />`,
    `import { UiDropdownMenuComponent } from '@angular-base-ui/core';`,
    'Supports Escape dismissal and aria-haspopup="menu".'
  ),
  doc(
    'context-menu',
    'Context Menu',
    'Navigation',
    'Right-click context menu wrapper for any target area.',
    `<ui-context-menu [items]="menuItems"><div>Right-click here</div></ui-context-menu>`,
    `import { UiContextMenuComponent } from '@angular-base-ui/core';`,
    'Closes on Escape or outside pointerdown.'
  ),
  doc(
    'sidebar',
    'Sidebar',
    'Navigation',
    'Collapsible navigation sidebar container.',
    `<ui-sidebar width="220px">Sidebar content</ui-sidebar>`,
    `import { UiSidebarComponent } from '@angular-base-ui/core';`,
    'Uses <aside> landmark with configurable aria-label.'
  ),
  doc(
    'accordion',
    'Accordion',
    'Navigation',
    'Expandable content sections supporting single or multiple open panels.',
    `<ui-accordion [items]="faqItems" />`,
    `import { UiAccordionComponent } from '@angular-base-ui/core';`,
    'Trigger buttons expose aria-expanded.'
  ),
  doc(
    'stepper',
    'Stepper',
    'Navigation',
    'Multi-step progress indicator with clickable steps.',
    `<ui-stepper [steps]="steps" [(activeIndex)]="step" />`,
    `import { UiStepperComponent } from '@angular-base-ui/core';`,
    'Active step sets aria-current="step".'
  ),
  doc(
    'navbar',
    'Navigation Bar',
    'Navigation',
    'Top application bar with brand, center nav, and action slots.',
    `<ui-navbar><div uiNavbarBrand>App</div><div uiNavbarActions>Actions</div></ui-navbar>`,
    `import { UiNavbarComponent } from '@angular-base-ui/core';`,
    'Uses <header> and <nav> semantic landmarks.'
  ),

  // 5. Feedback
  doc(
    'toast',
    'Toast / Notification',
    'Feedback',
    'Signal-driven toast notification service and container.',
    `<ui-button (click)="toast.show('Saved!', { severity: 'success' })">Show Toast</ui-button>`,
    `import { UiToastService } from '@angular-base-ui/core';\ntoast = inject(UiToastService);`,
    'Toast region uses aria-live="polite" and role="status".'
  ),
  doc(
    'dialog',
    'Dialog',
    'Feedback',
    'Accessible modal dialog with focus trapping and Escape dismissal.',
    `<ui-dialog [(open)]="open" title="Dialog Title">Content</ui-dialog>`,
    `import { UiDialogComponent } from '@angular-base-ui/core';\nopen = signal(false);`,
    'Uses role="dialog", aria-modal="true", and UiFocusTrapDirective.'
  ),
  doc(
    'modal',
    'Modal',
    'Feedback',
    'Modal dialog requiring explicit action (backdrop click disabled by default).',
    `<ui-modal [(open)]="open" title="Modal">Modal content</ui-modal>`,
    `import { UiModalComponent } from '@angular-base-ui/core';`,
    'Traps focus and restores focus to trigger on close.'
  ),
  doc(
    'confirm-dialog',
    'Confirmation Dialog',
    'Feedback',
    'Pre-built confirmation prompt with destructive mode support.',
    `<ui-confirm-dialog [(open)]="open" [destructive]="true" message="Delete item?" />`,
    `import { UiConfirmDialogComponent } from '@angular-base-ui/core';`,
    'Focuses first interactive button inside dialog.'
  ),
  doc(
    'drawer',
    'Drawer',
    'Feedback',
    'Slide-over panel anchored to left or right edge.',
    `<ui-drawer [(open)]="open" title="Inspector" position="right">Drawer body</ui-drawer>`,
    `import { UiDrawerComponent } from '@angular-base-ui/core';`,
    'Focus-trapped with Escape key closing.'
  ),
  doc(
    'popover',
    'Popover',
    'Feedback',
    'Floating popover panel anchored to a trigger button.',
    `<ui-popover triggerLabel="Open Popover">Popover content</ui-popover>`,
    `import { UiPopoverComponent } from '@angular-base-ui/core';`,
    'Closes on Escape or outside click.'
  ),
  doc(
    'alert',
    'Alert',
    'Feedback',
    'Inline status alert banner with optional dismiss button.',
    `<ui-alert severity="info" title="Notice" [dismissible]="true">Message</ui-alert>`,
    `import { UiAlertComponent } from '@angular-base-ui/core';`,
    'Uses role="alert" for immediate screen-reader announcement.'
  ),
  doc(
    'loading-overlay',
    'Loading Overlay',
    'Feedback',
    'Translucent loading backdrop over any container.',
    `<ui-loading-overlay [loading]="isLoading">Content</ui-loading-overlay>`,
    `import { UiLoadingOverlayComponent } from '@angular-base-ui/core';`,
    'Sets aria-busy on host and role="status" on spinner.'
  ),

  // 6. Layout
  doc(
    'container',
    'Container',
    'Layout',
    'Centered responsive max-width container.',
    `<ui-container maxWidth="960px">Content</ui-container>`,
    `import { UiContainerComponent } from '@angular-base-ui/core';`,
    'Pure layout primitive.'
  ),
  doc(
    'grid',
    'Grid',
    'Layout',
    'CSS Grid layout helper with configurable columns and gap.',
    `<ui-grid [columns]="3"><div>1</div><div>2</div><div>3</div></ui-grid>`,
    `import { UiGridComponent } from '@angular-base-ui/core';`,
    'Pure CSS Grid layout.'
  ),
  doc(
    'flex',
    'Flex Layout',
    'Layout',
    'Flexbox alignment and spacing wrapper.',
    `<ui-flex justify="space-between"><span>Left</span><span>Right</span></ui-flex>`,
    `import { UiFlexComponent } from '@angular-base-ui/core';`,
    'Pure CSS Flexbox layout.'
  ),
  doc(
    'card',
    'Card',
    'Layout',
    'Surface card with header, body, footer, and optional elevation.',
    `<ui-card title="Card Title" subtitle="Subtitle" [elevated]="true">Body</ui-card>`,
    `import { UiCardComponent } from '@angular-base-ui/core';`,
    'Uses semantic <article>, <header>, and <footer>.'
  ),
  doc(
    'panel',
    'Panel',
    'Layout',
    'Section panel with optional collapsible toggle.',
    `<ui-panel title="Details" [collapsible]="true">Panel body</ui-panel>`,
    `import { UiPanelComponent } from '@angular-base-ui/core';`,
    'Collapse button exposes aria-expanded.'
  ),
  doc(
    'splitter',
    'Splitter',
    'Layout',
    'Resizable split pane supporting mouse drag and keyboard arrows.',
    `<ui-splitter><div uiSplitterStart>Left</div><div uiSplitterEnd>Right</div></ui-splitter>`,
    `import { UiSplitterComponent } from '@angular-base-ui/core';`,
    'Gutter uses role="separator", tabindex="0", aria-valuenow, and ArrowLeft/ArrowRight.'
  ),
  doc(
    'scroll-container',
    'Scroll Container',
    'Layout',
    'Keyboard-scrollable bounded container.',
    `<ui-scroll-container maxHeight="160px">Long content...</ui-scroll-container>`,
    `import { UiScrollContainerComponent } from '@angular-base-ui/core';`,
    'Includes tabindex="0" for keyboard scrolling.'
  ),
  doc(
    'virtual-scroll',
    'Virtual Scroll',
    'Layout',
    'Native browser virtual scroll window for thousands of items.',
    `<ui-virtual-scroll [items]="rows" [itemHeight]="36" [viewportHeight]="200" />`,
    `import { UiVirtualScrollComponent } from '@angular-base-ui/core';`,
    'Renders only visible DOM rows plus overscan.'
  ),

  // 7. Other Components
  doc(
    'rating',
    'Rating',
    'Other Components',
    'Interactive star rating control with ControlValueAccessor.',
    `<ui-rating [(value)]="stars" [max]="5" />`,
    `import { UiRatingComponent } from '@angular-base-ui/core';\nstars = signal(4);`,
    'Uses role="radiogroup" and role="radio" with aria-checked.'
  ),
  doc(
    'color-picker',
    'Color Picker',
    'Other Components',
    'Native color swatch picker with hex readout and ControlValueAccessor.',
    `<ui-color-picker [(value)]="hex" />`,
    `import { UiColorPickerComponent } from '@angular-base-ui/core';\nhex = signal('#2563eb');`,
    'Uses native <input type="color">.'
  ),
  doc(
    'slider',
    'Slider',
    'Other Components',
    'Range slider with live numeric readout and ControlValueAccessor.',
    `<ui-slider [(value)]="volume" [min]="0" [max]="100" />`,
    `import { UiSliderComponent } from '@angular-base-ui/core';\nvolume = signal(50);`,
    'Uses native <input type="range">.'
  ),
  doc(
    'range-slider',
    'Range Slider',
    'Other Components',
    'Dual-thumb start/end range slider.',
    `<ui-range-slider [(range)]="bounds" [min]="0" [max]="100" />`,
    `import { UiRangeSliderComponent } from '@angular-base-ui/core';\nbounds = signal({ start: 20, end: 80 });`,
    'Each thumb has an explicit aria-label.'
  ),
  doc(
    'image-viewer',
    'Image Viewer',
    'Other Components',
    'Thumbnail image with click-to-zoom lightbox and zoom controls.',
    `<ui-image-viewer src="favicon.ico" alt="Angular Base UI" />`,
    `import { UiImageViewerComponent } from '@angular-base-ui/core';`,
    'Lightbox uses role="dialog", aria-modal="true", and Escape dismissal.'
  ),
  doc(
    'copy-button',
    'Copy Button',
    'Other Components',
    'One-click clipboard copy button with confirmation feedback.',
    `<ui-copy-button text="npm install @angular-base-ui/core" />`,
    `import { UiCopyButtonComponent } from '@angular-base-ui/core';`,
    'Updates aria-label when copied.'
  ),
];
