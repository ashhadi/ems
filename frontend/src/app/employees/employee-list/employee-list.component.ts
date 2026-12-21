import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { filter, finalize, switchMap } from 'rxjs';
import { Employee, EmployeeStatus, STATUS_LABELS } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog.component';
import { lengthOfService, matchesSearch, summarise } from './employee-list.helpers';

@Component({
  selector: 'app-employee-list',
  imports: [
    CurrencyPipe,
    DatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatTableModule,
    RouterLink,
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly employees = signal<Employee[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly deletingId = signal<number | null>(null);

  readonly search = signal('');
  readonly summary = computed(() => summarise(this.employees()));
  readonly visibleEmployees = computed(() =>
    this.employees().filter((employee) => matchesSearch(employee, this.search().trim())),
  );

  // Makes the helper available to the template
  readonly lengthOfService = lengthOfService;

  readonly columns = ['employeeNo', 'name', 'department', 'position', 'salary', 'hireDate', 'status', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);

    this.employeeService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (employees) => this.employees.set(employees),
        error: () => this.failed.set(true),
      });
  }

  confirmDelete(employee: Employee): void {
    const name = `${employee.firstName} ${employee.lastName}`;
    const data: ConfirmDialogData = {
      title: 'Delete employee?',
      message: `${name} (${employee.employeeNo}) will be removed from the list.`,
      confirmText: 'Delete',
    };

    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .pipe(
        filter((confirmed) => confirmed === true),
        switchMap(() => {
          this.deletingId.set(employee.id);
          return this.employeeService.delete(employee.id);
        }),
        finalize(() => this.deletingId.set(null)),
      )
      .subscribe({
        next: () => this.removeFromList(employee.id, `${name} was deleted.`),
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) {
            this.removeFromList(employee.id, `${name} had already been deleted.`);
          } else {
            this.snackBar.open(`Could not delete ${name}. Please try again.`, 'Close');
          }
        },
      });
  }

  private removeFromList(id: number, message: string): void {
    this.employees.update((employees) => employees.filter((e) => e.id !== id));
    this.snackBar.open(message, 'Close', { duration: 4000 });
  }

  statusLabel(status: EmployeeStatus): string {
    return STATUS_LABELS[status];
  }
}
