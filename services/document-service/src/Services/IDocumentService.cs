using DocumentService.Models;

namespace DocumentService.Services;

public interface IDocumentService
{
    Task<Document> UploadAsync(UploadDocumentRequest request, Guid uploadedBy);
    Task<IEnumerable<Document>> ListByPermitAsync(Guid permitId);
    Task<Document?> VerifyAsync(Guid id, DocumentVerifyRequest request);
    Task<string?> GetSignedUrlAsync(Guid id);
}
