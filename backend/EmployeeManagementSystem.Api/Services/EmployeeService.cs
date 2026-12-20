using System.Linq.Expressions;
using EmployeeManagementSystem.Api.Data;
using EmployeeManagementSystem.Api.Dtos;
using EmployeeManagementSystem.Api.Entities;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementSystem.Api.Exceptions;
using Microsoft.Data.SqlClient;

namespace EmployeeManagementSystem.Api.Services;

public class EmployeeService(AppDbContext db) : IEmployeeService
{
    private static readonly Expression<Func<Employee, EmployeeDto>> ToDto = e => new EmployeeDto(
        e.Id,
        e.EmployeeNo,
        e.FirstName,
        e.LastName,
        e.Email,
        e.Phone,
        e.Position,
        e.Salary,
        e.HireDate,
        e.Status,
        e.DepartmentId,
        e.Department.Name);

    public Task<List<EmployeeDto>> GetAllAsync(CancellationToken cancellationToken) =>
        db.Employees
            .OrderBy(e => e.EmployeeNo)
            .Select(ToDto)
            .ToListAsync(cancellationToken);

    public Task<EmployeeDto?> GetByIdAsync(int id, CancellationToken cancellationToken) =>
        db.Employees
            .Where(e => e.Id == id)
            .Select(ToDto)
            .FirstOrDefaultAsync(cancellationToken);

        public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto request, CancellationToken cancellationToken)
    {
        await EnsureDepartmentExistsAsync(request.DepartmentId, cancellationToken);

        var employee = new Employee
        {
            EmployeeNo = request.EmployeeNo.Trim(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = request.Email.Trim(),
            Phone = NullIfBlank(request.Phone),
            Position = request.Position.Trim(),
            Salary = request.Salary,
            HireDate = request.HireDate!.Value,
            DepartmentId = request.DepartmentId
        };

        db.Employees.Add(employee);
        await SaveAsync(cancellationToken);

        return (await GetByIdAsync(employee.Id, cancellationToken))!;
    }

    public async Task<bool> UpdateAsync(int id, UpdateEmployeeDto request, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
        if (employee is null)
            return false;

        await EnsureDepartmentExistsAsync(request.DepartmentId, cancellationToken);

        employee.FirstName = request.FirstName.Trim();
        employee.LastName = request.LastName.Trim();
        employee.Email = request.Email.Trim();
        employee.Phone = NullIfBlank(request.Phone);
        employee.Position = request.Position.Trim();
        employee.Salary = request.Salary;
        employee.HireDate = request.HireDate!.Value;
        employee.Status = request.Status!.Value;
        employee.DepartmentId = request.DepartmentId;

        await SaveAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
        if (employee is null)
            return false;

        employee.IsDeleted = true;
        await SaveAsync(cancellationToken);
        return true;
    }

    private async Task EnsureDepartmentExistsAsync(int departmentId, CancellationToken cancellationToken)
    {
        if (!await db.Departments.AnyAsync(d => d.Id == departmentId, cancellationToken))
            throw new InvalidFieldException("departmentId", "Department does not exist.");
    }

    private async Task SaveAsync(CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        // 2601 is SQL Server's error number for a duplicate value in a unique index
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 } sqlError)
        {
            throw sqlError.Message.Contains("IX_Employees_Email")
                ? new ConflictException("email", "This email is already in use.")
                : new ConflictException("employeeNo", "This employee number is already in use.");
        }
    }

    private static string? NullIfBlank(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}