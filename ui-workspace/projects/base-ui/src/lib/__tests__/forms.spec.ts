import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { UiCheckboxComponent } from '../components/checkbox/checkbox.component';
import { UiInputComponent } from '../components/input/input.component';
import { UiPasswordInputComponent } from '../components/password-input/password-input.component';
import { UiSwitchComponent } from '../components/switch/switch.component';

@Component({
  imports: [
    ReactiveFormsModule,
    UiInputComponent,
    UiPasswordInputComponent,
    UiCheckboxComponent,
    UiSwitchComponent,
  ],
  template: `
    <ui-input [formControl]="nameCtrl" [invalid]="nameCtrl.invalid" />
    <ui-password-input [formControl]="pwdCtrl" />
    <ui-checkbox [formControl]="chkCtrl" label="Agree" />
    <ui-switch [formControl]="swCtrl" label="Notify" />
  `,
})
class TestFormsHost {
  nameCtrl = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  pwdCtrl = new FormControl('secret', { nonNullable: true });
  chkCtrl = new FormControl(false, { nonNullable: true });
  swCtrl = new FormControl(true, { nonNullable: true });
}

describe('Form Components & Reactive Forms Integration', () => {
  let fixture: ComponentFixture<TestFormsHost>;
  let host: TestFormsHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFormsHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestFormsHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('binds ControlValueAccessor and propagates invalid/disabled states', () => {
    const inputEl = fixture.nativeElement.querySelector('ui-input input') as HTMLInputElement;
    expect(inputEl.getAttribute('aria-invalid')).toBe('true');

    inputEl.value = 'Alice';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.nameCtrl.value).toBe('Alice');
    expect(host.nameCtrl.valid).toBe(true);

    host.nameCtrl.disable();
    fixture.detectChanges();
    expect(inputEl.disabled).toBe(true);
  });

  it('toggles password visibility with accessible aria-pressed', () => {
    const pwdInput = fixture.nativeElement.querySelector('ui-password-input input') as HTMLInputElement;
    const toggleBtn = fixture.nativeElement.querySelector('ui-password-input button') as HTMLButtonElement;

    expect(pwdInput.type).toBe('password');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

    toggleBtn.click();
    fixture.detectChanges();
    expect(pwdInput.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('supports switch role="switch" and aria-checked', () => {
    const swBtn = fixture.nativeElement.querySelector('ui-switch button[role="switch"]') as HTMLButtonElement;
    expect(swBtn.getAttribute('aria-checked')).toBe('true');

    swBtn.click();
    fixture.detectChanges();
    expect(host.swCtrl.value).toBe(false);
    expect(swBtn.getAttribute('aria-checked')).toBe('false');
  });
});
