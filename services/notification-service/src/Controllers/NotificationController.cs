using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NotificationService.Models;
using NotificationService.Services;

namespace NotificationService.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationController : ControllerBase
{
    private readonly INotificationDispatcher _dispatcher;

    public NotificationController(INotificationDispatcher dispatcher) => _dispatcher = dispatcher;

    [HttpPost("send")]
    [Authorize(Roles = "ADMIN,SUPERVISOR")]
    public async Task<IActionResult> Send([FromBody] SendNotificationRequest request)
    {
        var result = await _dispatcher.SendAsync(request);
        return result.Success ? Ok(result) : StatusCode(500, result.Error);
    }

    [HttpGet("my")]
    public async Task<IActionResult> MyNotifications([FromQuery] int page = 1)
    {
        var userId = Guid.Parse(User.FindFirst("sub")!.Value);
        return Ok(await _dispatcher.GetForUserAsync(userId, page));
    }
}
