import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, Observable, of } from 'rxjs';
import { Department } from '../../models/department.model';
import { EmployeeRequest, EmployeeStatus, STATUS_LABELS } from '../../models/employee.model';
import { DepartmentService } from '../../services/department.service';
import { EmployeeService } from '../../services/employee.service';
import { MALAYSIAN_PHONE, notBlank, notInFuture, today } from './employee-form.validators';

@Component({
  selector: 'app-employee-form',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss',
})
export class EmployeeFormComponent implements OnInit {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  // Set on /employees/:id/edit, null on /employees/new
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  readonly departments = signal<Department[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);

  readonly today = today();
  readonly statuses = Object.entries(STATUS_LABELS) as [EmployeeStatus, string][];

  readonly form = this.formBuilder.group({
    employeeNo: ['', [Validators.required, notBlank, Validators.maxLength(20)]],
    firstName: ['', [Validators.required, notBlank, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, notBlank, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phone: ['', Validators.pattern(MALAYSIAN_PHONE)],
    position: ['', [Validators.required, notBlank, Validators.maxLength(100)]],
    departmentId: [null as number | null, Validators.required],
    salary: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(1_000_000)]],
    hireDate: ['', [Validators.required, notInFuture]],
    status: ['Active' as EmployeeStatus, Validators.required],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);

    forkJoin({
      departments: this.departmentService.getAll(),
      employee: this.id ? this.employeeService.getById(this.id) : of(null),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ departments, employee }) => {
          this.departments.set(departments);

          if (employee) {
            this.form.patchValue({ ...employee, phone: employee.phone ?? '' });
            this.form.controls.employeeNo.disable();
          }
        },
        error: (error: HttpErrorResponse) =>
          this.loadError.set(
            error.status === 404
              ? 'This employee does not exist or has been deleted.'
              : 'Could not load the form. Check that the API is running.',
          ),
      });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    this.sendRequest()
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snackBar.open(this.id ? 'Changes saved.' : 'Employee added.', 'Close', { duration: 4000 });
          this.router.navigate(['/employees']);
        },
        error: (error: HttpErrorResponse) => this.showSaveError(error),
      });
  }

  errorMessage(control: AbstractControl): string {
    const errors = control.errors ?? {};

    if (errors['server']) return errors['server'];
    if (errors['required']) return 'This field is required.';
    if (errors['maxlength']) return `Use at most ${errors['maxlength'].requiredLength} characters.`;
    if (errors['email']) return 'Enter a valid email address.';
    if (errors['pattern']) return 'Enter a valid Malaysian phone number, e.g. 012-3456789.';
    if (errors['min'] || errors['max']) return 'Salary must be between 0.01 and 1,000,000.';
    if (errors['futureDate']) return 'Hire date cannot be in the future.';
    return '';
  }

  private sendRequest(): Observable<unknown> {
    const { employeeNo, status, ...value } = this.form.getRawValue();
    const request: EmployeeRequest = {
      ...value,
      phone: value.phone || null,
      // Validators.required guarantees these are set
      salary: value.salary!,
      departmentId: value.departmentId!,
    };

    return this.id
      ? this.employeeService.update(this.id, { ...request, status })
      : this.employeeService.create({ ...request, employeeNo });
  }

  private showSaveError(error: HttpErrorResponse): void {
    // 400 and 409 responses list their messages by field name
    const fieldErrors: Record<string, string[]> = error.error?.errors ?? {};
    let shownOnForm = false;

    for (const [field, messages] of Object.entries(fieldErrors)) {
      const control = this.form.get(field);
      if (control) {
        control.setErrors({ server: messages[0] });
        control.markAsTouched();
        shownOnForm = true;
      }
    }

    if (!shownOnForm) {
      const message =
        error.status === 404
          ? 'This employee has been deleted, so the changes were not saved.'
          : 'Could not save the employee. Please try again.';
      this.snackBar.open(message, 'Close');
    }
  }
}
