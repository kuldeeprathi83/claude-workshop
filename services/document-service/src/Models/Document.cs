namespace DocumentService.Models;

public enum DocType { SITE_PLAN, OWNERSHIP_PROOF, NOC, STRUCTURAL_DRAWING, OTHER }

public class Document
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid PermitId { get; set; }
    public Guid UploadedBy { get; set; }
    public DocType DocType { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string StoragePath { get; set; } = string.Empty;
    public bool IsVerified { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public record UploadDocumentRequest(Guid PermitId, DocType DocType, string FileName, Stream FileStream);
public record DocumentVerifyRequest(bool IsVerified, string? ReviewNote);
