using EmployeeManagementSystem.Api.Dtos;

namespace EmployeeManagementSystem.Api.Services;

public interface IEmployeeService
{
    Task<List<EmployeeDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<EmployeeDto?> GetByIdAsync(int id, CancellationToken cancellationToken);
}