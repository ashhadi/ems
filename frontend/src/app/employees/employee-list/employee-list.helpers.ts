import { Employee, STATUS_LABELS } from '../../models/employee.model';

/** Time since the hire date, such as "2 years 5 months". Expects yyyy-MM-dd. */
export function lengthOfService(hireDate: string, now = new Date()): string {
  const [year, month, day] = hireDate.split('-').map(Number);

  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  if (now.getDate() < day) {
    months--; // this month isn't complete yet
  }

  if (months < 1) {
    return 'Less than a month';
  }

  const parts = [plural(Math.floor(months / 12), 'year'), plural(months % 12, 'month')];
  return parts.filter((part) => !part.startsWith('0')).join(' ');
}

/** A line such as "12 employees, 2 on leave, 1 resigned". */
export function summarise(employees: Employee[]): string {
  const parts = [plural(employees.length, 'employee')];

  for (const status of ['OnLeave', 'Resigned'] as const) {
    const count = employees.filter((e) => e.status === status).length;
    if (count > 0) {
      parts.push(`${count} ${STATUS_LABELS[status].toLowerCase()}`);
    }
  }

  return parts.join(', ');
}

/** Every word typed has to appear somewhere, so "claims tan" finds Wei Ming Tan in Claims. */
export function matchesSearch(employee: Employee, search: string): boolean {
  const text = [
    employee.employeeNo,
    employee.firstName,
    employee.lastName,
    employee.email,
    employee.departmentName,
    employee.position,
  ]
    .join(' ')
    .toLowerCase();

  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
