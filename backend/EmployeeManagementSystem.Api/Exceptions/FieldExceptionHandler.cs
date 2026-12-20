using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagementSystem.Api.Exceptions;

public class FieldExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not FieldException error)
            return false;

        var status = error is ConflictException
            ? StatusCodes.Status409Conflict
            : StatusCodes.Status400BadRequest;

        var problem = new ValidationProblemDetails(
            new Dictionary<string, string[]> { [error.Field] = [error.Message] })
        {
            Status = status
        };

        httpContext.Response.StatusCode = status;
        await httpContext.Response.WriteAsJsonAsync(
            problem, options: null, contentType: "application/problem+json", cancellationToken);
        return true;
    }
}