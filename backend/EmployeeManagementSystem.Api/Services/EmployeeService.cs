using System.Linq.Expressions;
using EmployeeManagementSystem.Api.Data;
using EmployeeManagementSystem.Api.Dtos;
using EmployeeManagementSystem.Api.Entities;
using Microsoft.EntityFrameworkCore;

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
}