import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiSelectComponent } from '../components/select/select.component';
import { UiOption } from '../core/types';

@Component({
  imports: [UiSelectComponent],
  template: `<ui-select [options]="options" [(value)]="selected" />`,
})
class TestSelectHost {
  options: UiOption<string>[] = [
    { label: 'Alpha', value: 'a' },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c' },
  ];
  selected = signal<string | null>(null);
}

describe('UiSelectComponent Keyboard & Filtering', () => {
  let fixture: ComponentFixture<TestSelectHost>;
  let host: TestSelectHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestSelectHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestSelectHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('opens on ArrowDown, navigates, and selects on Enter', () => {
    const trigger = fixture.nativeElement.querySelector('.ui-select-trigger') as HTMLButtonElement;
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(host.selected()).toBe('b');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('filters options via search input', () => {
    const trigger = fixture.nativeElement.querySelector('.ui-select-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const search = fixture.nativeElement.querySelector('.ui-select-search') as HTMLInputElement;
    search.value = 'Gam';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const options = fixture.nativeElement.querySelectorAll('.ui-select-option');
    expect(options.length).toBe(1);
    expect(options[0].textContent).toContain('Gamma');
  });
});
