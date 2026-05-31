using Moq;
using DocumentService.Models;
using DocumentService.Repositories;
using DocumentService.Services;
using Xunit;

namespace DocumentService.Tests.Unit;

public class DocumentServiceTests
{
    private readonly Mock<IDocumentRepository> _repoMock = new();
    private readonly Mock<IStorageProvider> _storageMock = new();

    [Fact]
    public async Task Upload_ValidFile_ReturnsDocument()
    {
        var permitId = Guid.NewGuid();
        var uploadedBy = Guid.NewGuid();
        var stream = new MemoryStream(new byte[] { 1, 2, 3 });
        var request = new UploadDocumentRequest(permitId, DocType.SITE_PLAN, "site_plan.pdf", stream);

        _storageMock.Setup(s => s.UploadAsync(It.IsAny<string>(), stream))
            .ReturnsAsync("permits/tenant1/site_plan.pdf");
        _repoMock.Setup(r => r.CreateAsync(It.IsAny<Document>()))
            .ReturnsAsync((Document d) => d);

        var svc = new DocumentServiceImpl(_repoMock.Object, _storageMock.Object);
        var result = await svc.UploadAsync(request, uploadedBy);

        Assert.Equal(DocType.SITE_PLAN, result.DocType);
        Assert.Equal("site_plan.pdf", result.FileName);
    }

    [Fact]
    public async Task Verify_ExistingDoc_SetsIsVerified()
    {
        var doc = new Document { Id = Guid.NewGuid(), IsVerified = false };
        _repoMock.Setup(r => r.GetByIdAsync(doc.Id)).ReturnsAsync(doc);
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<Document>())).ReturnsAsync(doc);

        var svc = new DocumentServiceImpl(_repoMock.Object, _storageMock.Object);
        var result = await svc.VerifyAsync(doc.Id, new DocumentVerifyRequest(true, "Looks correct"));

        Assert.NotNull(result);
        Assert.True(result.IsVerified);
    }

    [Fact]
    public async Task GetSignedUrl_NonExistentDoc_ReturnsNull()
    {
        _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<Guid>())).ReturnsAsync((Document?)null);

        var svc = new DocumentServiceImpl(_repoMock.Object, _storageMock.Object);
        var url = await svc.GetSignedUrlAsync(Guid.NewGuid());

        Assert.Null(url);
    }
}
