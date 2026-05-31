using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using DocumentService.Models;
using DocumentService.Services;

namespace DocumentService.Controllers;

[ApiController]
[Route("api/documents")]
[Authorize]
public class DocumentController : ControllerBase
{
    private readonly IDocumentService _docs;

    public DocumentController(IDocumentService docs) => _docs = docs;

    [HttpPost]
    [Authorize(Roles = "APPLICANT")]
    [RequestSizeLimit(20 * 1024 * 1024)] // 20 MB
    public async Task<IActionResult> Upload([FromForm] Guid permitId, [FromForm] DocType docType, IFormFile file)
    {
        var uploadedBy = Guid.Parse(User.FindFirst("sub")!.Value);
        var request = new UploadDocumentRequest(permitId, docType, file.FileName, file.OpenReadStream());
        var doc = await _docs.UploadAsync(request, uploadedBy);
        return Ok(doc);
    }

    [HttpGet("permit/{permitId}")]
    public async Task<IActionResult> ListForPermit(Guid permitId)
        => Ok(await _docs.ListByPermitAsync(permitId));

    [HttpPatch("{id}/verify")]
    [Authorize(Roles = "REVIEWER,SUPERVISOR")]
    public async Task<IActionResult> Verify(Guid id, [FromBody] DocumentVerifyRequest request)
    {
        var doc = await _docs.VerifyAsync(id, request);
        return doc is null ? NotFound() : Ok(doc);
    }

    [HttpGet("{id}/download-url")]
    public async Task<IActionResult> DownloadUrl(Guid id)
    {
        var url = await _docs.GetSignedUrlAsync(id);
        return url is null ? NotFound() : Ok(new { url });
    }
}
