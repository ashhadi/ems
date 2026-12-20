using EmployeeManagementSystem.Api.Dtos;

namespace EmployeeManagementSystem.Api.Services;

public interface IDepartmentService
{
    Task<List<DepartmentDto>> GetAllAsync(CancellationToken cancellationToken);
}