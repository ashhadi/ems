namespace EmployeeManagementSystem.Api.Exceptions;

public abstract class FieldException(string field, string message) : Exception(message)
{
    public string Field { get; } = field;
}

public class InvalidFieldException(string field, string message) : FieldException(field, message);

public class ConflictException(string field, string message) : FieldException(field, message);