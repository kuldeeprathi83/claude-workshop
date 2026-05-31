namespace UserService.Models;

public enum UserRole { APPLICANT, REVIEWER, SUPERVISOR, ADMIN }

public class User
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public UserRole Role { get; set; } = UserRole.APPLICANT;
    public string? Department { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public record CreateUserRequest(string FullName, string? Phone, UserRole Role, string? Department);
public record UpdateRoleRequest(UserRole Role, string? Department);
