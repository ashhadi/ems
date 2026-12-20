using EmployeeManagementSystem.Api.Dtos;

namespace EmployeeManagementSystem.Api.Services;

public interface IEmployeeService
{
    Task<List<EmployeeDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<EmployeeDto?> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<EmployeeDto> CreateAsync(CreateEmployeeDto request, CancellationToken cancellationToken);
    Task<bool> UpdateAsync(int id, UpdateEmployeeDto request, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}