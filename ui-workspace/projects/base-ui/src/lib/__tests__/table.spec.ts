import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiTableColumn, UiTableComponent } from '../components/table/table.component';

interface RowItem extends Record<string, unknown> {
  id: number;
  name: string;
  score: number;
}

@Component({
  imports: [UiTableComponent],
  template: `
    <ui-table
      [data]="rows"
      [columns]="columns"
      [searchable]="true"
      [paginated]="true"
      [pageSize]="2"
      selectionMode="multiple"
      [(selectedRows)]="selected"
    />
  `,
})
class TestTableHost {
  rows: RowItem[] = [
    { id: 1, name: 'Charlie', score: 30 },
    { id: 2, name: 'Alice', score: 10 },
    { id: 3, name: 'Bob', score: 20 },
  ];
  columns: UiTableColumn<RowItem>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'score', header: 'Score', sortable: true },
  ];
  selected = signal<RowItem[]>([]);
}

describe('UiTableComponent Behavior', () => {
  let fixture: ComponentFixture<TestTableHost>;
  let host: TestTableHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestTableHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestTableHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('paginates, sorts, filters, and selects rows', () => {
    let bodyRows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(bodyRows.length).toBe(2);

    const sortBtn = fixture.nativeElement.querySelector('.ui-th-btn') as HTMLButtonElement;
    sortBtn.click();
    fixture.detectChanges();

    bodyRows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(bodyRows[0].textContent).toContain('Alice');

    const search = fixture.nativeElement.querySelector('.ui-table-search') as HTMLInputElement;
    search.value = 'Bob';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    bodyRows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(bodyRows.length).toBe(1);
    expect(bodyRows[0].textContent).toContain('Bob');

    const rowCheckbox = fixture.nativeElement.querySelector('tbody input[type="checkbox"]') as HTMLInputElement;
    rowCheckbox.click();
    fixture.detectChanges();
    expect(host.selected().length).toBe(1);
    expect(host.selected()[0].name).toBe('Bob');
  });
});
