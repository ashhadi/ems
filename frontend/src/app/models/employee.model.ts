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

export const STATUS_LABELS: Record<EmployeeStatus, string> = {
  Active: 'Active',
  OnLeave: 'On leave',
  Resigned: 'Resigned',
};