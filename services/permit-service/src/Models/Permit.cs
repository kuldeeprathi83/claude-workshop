namespace PermitService.Models;

public enum PermitStatus { DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, ESCALATED }

public class Permit
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid ApplicantId { get; set; }
    public Guid? ReviewerId { get; set; }
    public string? PermitNumber { get; set; }
    public PermitStatus Status { get; set; } = PermitStatus.DRAFT;
    public string PropertyAddress { get; set; } = string.Empty;
    public decimal? PlotAreaSqm { get; set; }
    public string? ConstructionType { get; set; }
    public string? Remarks { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public record CreatePermitRequest(
    string PropertyAddress,
    decimal? PlotAreaSqm,
    string? ConstructionType
);

public record ReviewRequest(
    string Decision,   // APPROVED | REJECTED | ESCALATED
    string? Remarks
);

public record WorkflowResult(bool Success, Permit? Permit, string? Error);
