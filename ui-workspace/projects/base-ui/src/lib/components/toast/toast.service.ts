import { Injectable, signal } from '@angular/core';
import { UiSeverity } from '../../core/types';
import { nextUiId } from '../../utilities/id-generator';

export interface UiToastMessage {
  id: string;
  title: string;
  description?: string;
  severity: UiSeverity;
  durationMs: number;
}

@Injectable({ providedIn: 'root' })
export class UiToastService {
  private readonly _toasts = signal<UiToastMessage[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(
    title: string,
    options: { description?: string; severity?: UiSeverity; durationMs?: number } = {}
  ): string {
    const id = nextUiId('ui-toast');
    const toast: UiToastMessage = {
      id,
      title,
      description: options.description,
      severity: options.severity ?? 'info',
      durationMs: options.durationMs ?? 4000,
    };

    this._toasts.update((list) => [...list, toast]);
    if (toast.durationMs > 0) {
      setTimeout(() => this.dismiss(id), toast.durationMs);
    }
    return id;
  }

  dismiss(id: string): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  clear(): void {
    this._toasts.set([]);
  }
}
