import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiDialogComponent } from '../components/dialog/dialog.component';
import { UiToastContainerComponent } from '../components/toast/toast-container.component';
import { UiToastService } from '../components/toast/toast.service';

@Component({
  imports: [UiDialogComponent, UiToastContainerComponent],
  template: `
    <ui-dialog [(open)]="open" title="Settings">
      <button type="button" id="inside-btn">Inside Action</button>
    </ui-dialog>
    <ui-toast-container />
  `,
})
class TestFeedbackHost {
  open = signal(false);
}

describe('Dialog Accessibility & Toast Service', () => {
  let fixture: ComponentFixture<TestFeedbackHost>;
  let host: TestFeedbackHost;
  let toastService: UiToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFeedbackHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestFeedbackHost);
    host = fixture.componentInstance;
    toastService = TestBed.inject(UiToastService);
    fixture.detectChanges();
  });

  it('renders dialog with role="dialog", aria-modal="true", and closes on Escape', () => {
    host.open.set(true);
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialog).toBeTruthy();
    expect(dialog.getAttribute('aria-modal')).toBe('true');

    const backdrop = fixture.nativeElement.querySelector('.ui-dialog-backdrop') as HTMLElement;
    backdrop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(host.open()).toBe(false);
  });

  it('displays and dismisses toast notifications', () => {
    const id = toastService.show('Saved', { severity: 'success', durationMs: 0 });
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.ui-toast') as HTMLElement;
    expect(toast.textContent).toContain('Saved');

    toastService.dismiss(id);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ui-toast')).toBeNull();
  });
});
