import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { UiThemeService } from '../theme/theme.service';

describe('UiThemeService', () => {
  let service: UiThemeService;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UiThemeService);
    doc = TestBed.inject(DOCUMENT);
  });

  it('defaults to light theme and toggles to dark', () => {
    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);

    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(doc.documentElement.getAttribute('data-ui-theme')).toBe('dark');
  });

  it('registers and applies custom themes with CSS tokens', () => {
    service.registerCustomTheme({
      name: 'brand',
      base: 'light',
      tokens: { '--ui-primary': '#9333ea' },
    });

    service.setTheme('brand');
    expect(service.theme()).toBe('brand');
    expect(doc.documentElement.style.getPropertyValue('--ui-primary')).toBe('#9333ea');

    service.setTheme('light');
    expect(doc.documentElement.style.getPropertyValue('--ui-primary')).toBe('');
  });
});
