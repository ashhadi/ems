using EmployeeManagementSystem.Api.Entities;

namespace EmployeeManagementSystem.Api.Dtos;

public record EmployeeDto(
    int Id,
    string EmployeeNo,
    string FirstName,
    string LastName,
    string Email,
    string? Phone,
    string Position,
    decimal Salary,
    DateOnly HireDate,
    EmployeeStatus Status,
    int DepartmentId,
    string DepartmentName);