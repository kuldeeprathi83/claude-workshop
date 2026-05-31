using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PermitService.Models;
using PermitService.Services;

namespace PermitService.Controllers;

[ApiController]
[Route("api/permits")]
[Authorize]
public class PermitController : ControllerBase
{
    private readonly IPermitWorkflowService _workflow;

    public PermitController(IPermitWorkflowService workflow)
        => _workflow = workflow;

    [HttpGet("{id}")]
    public async Task<IActionResult> Get(Guid id)
    {
        var permit = await _workflow.GetByIdAsync(id);
        return permit is null ? NotFound() : Ok(permit);
    }

    [HttpPost]
    [Authorize(Roles = "APPLICANT")]
    public async Task<IActionResult> Create([FromBody] CreatePermitRequest request)
    {
        var permit = await _workflow.CreateDraftAsync(request);
        return CreatedAtAction(nameof(Get), new { id = permit.Id }, permit);
    }

    [HttpPost("{id}/submit")]
    [Authorize(Roles = "APPLICANT")]
    public async Task<IActionResult> Submit(Guid id)
    {
        var result = await _workflow.SubmitAsync(id);
        return result.Success ? Ok(result) : BadRequest(result.Error);
    }

    [HttpPost("{id}/review")]
    [Authorize(Roles = "REVIEWER,SUPERVISOR")]
    public async Task<IActionResult> Review(Guid id, [FromBody] ReviewRequest request)
    {
        var result = await _workflow.ReviewAsync(id, request);
        return result.Success ? Ok(result) : BadRequest(result.Error);
    }

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] PermitStatus? status, [FromQuery] int page = 1)
    {
        var permits = await _workflow.ListAsync(status, page);
        return Ok(permits);
    }
}
