export type EmployeeStatus = 'Active' | 'OnLeave' | 'Resigned';

export interface Employee {
  id: number;
  employeeNo: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  position: string;
  salary: number;
  hireDate: string;
  status: EmployeeStatus;
  departmentId: number;
  departmentName: string;
}

export interface EmployeeRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  position: string;
  salary: number;
  hireDate: string;
  departmentId: number;
}

export interface CreateEmployeeRequest extends EmployeeRequest {
  employeeNo: string;
}

export interface UpdateEmployeeRequest extends EmployeeRequest {
  status: EmployeeStatus;
}

export const STATUS_LABELS: Record<EmployeeStatus, string> = {
  Active: 'Active',
  OnLeave: 'On leave',
  Resigned: 'Resigned',
};
