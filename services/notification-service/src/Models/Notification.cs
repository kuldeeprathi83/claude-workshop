namespace NotificationService.Models;

public enum NotifStatus { PENDING, SENT, FAILED }
public enum NotifChannel { EMAIL, SMS, IN_APP }

public class Notification
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid? PermitId { get; set; }
    public Guid RecipientId { get; set; }
    public NotifChannel Channel { get; set; }
    public string? Subject { get; set; }
    public string Body { get; set; } = string.Empty;
    public NotifStatus Status { get; set; } = NotifStatus.PENDING;
    public DateTime? SentAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public record SendNotificationRequest(
    Guid TenantId,
    Guid RecipientId,
    NotifChannel Channel,
    string TemplateKey,
    Dictionary<string, string> Variables,
    Guid? PermitId = null
);
