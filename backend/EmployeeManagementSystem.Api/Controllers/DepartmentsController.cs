using EmployeeManagementSystem.Api.Dtos;
using EmployeeManagementSystem.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagementSystem.Api.Controllers;

[ApiController]
[Route("api/departments")]
public class DepartmentsController(IDepartmentService departmentService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<DepartmentDto>>> GetAll(CancellationToken cancellationToken)
    {
        return await departmentService.GetAllAsync(cancellationToken);
    }
}