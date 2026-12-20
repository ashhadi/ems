using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementSystem.Api.Validation;

public class NotInFutureAttribute : ValidationAttribute
{
    public override bool IsValid(object? value)
    {
        // Malaysia is UTC+8 all year
        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(8));
        return value is not DateOnly date || date <= today;
    }
}