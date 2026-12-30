export type UiSize = 'sm' | 'md' | 'lg';
export type UiVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type UiSeverity = 'info' | 'success' | 'warning' | 'danger';
export type UiOrientation = 'horizontal' | 'vertical';

export interface UiOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
  group?: string;
  description?: string;
}

export interface UiTreeNode<T = unknown> {
  id: string;
  label: string;
  data?: T;
  disabled?: boolean;
  children?: UiTreeNode<T>[];
  hasChildren?: boolean;
  expanded?: boolean;
}
