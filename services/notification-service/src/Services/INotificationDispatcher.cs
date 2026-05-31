using NotificationService.Models;

namespace NotificationService.Services;

public interface INotificationDispatcher
{
    Task<DispatchResult> SendAsync(SendNotificationRequest request);
    Task<IEnumerable<Notification>> GetForUserAsync(Guid userId, int page);
}

public record DispatchResult(bool Success, string? Error = null);
