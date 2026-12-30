import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'components/input', pathMatch: 'full' },
  {
    path: 'components/:id',
    loadComponent: () =>
      import('./features/component-demo/component-demo.component').then(
        (m) => m.ComponentDemoComponent
      ),
  },
];
