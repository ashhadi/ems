using System.ComponentModel.DataAnnotations;
using EmployeeManagementSystem.Api.Entities;
using EmployeeManagementSystem.Api.Validation;

namespace EmployeeManagementSystem.Api.Dtos;

public abstract class EmployeeRequest
{
    [Required, MaxLength(100)]
    public string FirstName { get; init; } = "";

    [Required, MaxLength(100)]
    public string LastName { get; init; } = "";

    [Required, EmailAddress, MaxLength(255)]
    public string Email { get; init; } = "";

    [RegularExpression(@"^(\+?60|0)[1-9]\d?-?\d{6,8}$",
        ErrorMessage = "Enter a valid Malaysian phone number, e.g. 012-3456789.")]
    public string? Phone { get; init; }

    [Required, MaxLength(100)]
    public string Position { get; init; } = "";

    [Range(0.01, 1_000_000, ErrorMessage = "Salary must be between 0.01 and 1,000,000.")]
    public decimal Salary { get; init; }

    [Required, NotInFuture(ErrorMessage = "Hire date cannot be in the future.")]
    public DateOnly? HireDate { get; init; }

    [Range(1, int.MaxValue, ErrorMessage = "Select a department.")]
    public int DepartmentId { get; init; }
}

public class CreateEmployeeDto : EmployeeRequest
{
    [Required, MaxLength(20)]
    public string EmployeeNo { get; init; } = "";
}

public class UpdateEmployeeDto : EmployeeRequest
{
    [Required, EnumDataType(typeof(EmployeeStatus))]
    public EmployeeStatus? Status { get; init; }
}