using EmployeeManagementSystem.Api.Data;
using EmployeeManagementSystem.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementSystem.Api.Services;

public class DepartmentService(AppDbContext db) : IDepartmentService
{
    public Task<List<DepartmentDto>> GetAllAsync(CancellationToken cancellationToken) =>
        db.Departments
            .OrderBy(d => d.Name)
            .Select(d => new DepartmentDto(d.Id, d.Name))
            .ToListAsync(cancellationToken);
}