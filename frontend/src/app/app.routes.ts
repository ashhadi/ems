import { Routes } from '@angular/router';

const loadEmployeeForm = () =>
  import('./employees/employee-form/employee-form.component').then((m) => m.EmployeeFormComponent);

export const routes: Routes = [
  { path: '', redirectTo: 'employees', pathMatch: 'full' },
  {
    path: 'employees',
    loadComponent: () =>
      import('./employees/employee-list/employee-list.component').then((m) => m.EmployeeListComponent),
  },
  { path: 'employees/new', loadComponent: loadEmployeeForm },
  { path: 'employees/:id/edit', loadComponent: loadEmployeeForm },
  { path: '**', redirectTo: 'employees' },
];
