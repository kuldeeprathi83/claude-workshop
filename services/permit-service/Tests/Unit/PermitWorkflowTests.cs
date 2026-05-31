using Moq;
using PermitService.Models;
using PermitService.Repositories;
using PermitService.Services;
using Xunit;

namespace PermitService.Tests.Unit;

public class PermitWorkflowTests
{
    private readonly Mock<IPermitRepository> _repoMock = new();
    private readonly Mock<IAuditService> _auditMock = new();

    [Fact]
    public async Task Submit_WhenDraft_ChangesStatusToSubmitted()
    {
        var permit = new Permit { Id = Guid.NewGuid(), Status = PermitStatus.DRAFT };
        _repoMock.Setup(r => r.GetByIdAsync(permit.Id)).ReturnsAsync(permit);
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<Permit>())).ReturnsAsync(permit);

        var svc = new PermitWorkflowService(_repoMock.Object, _auditMock.Object);
        var result = await svc.SubmitAsync(permit.Id);

        Assert.True(result.Success);
        Assert.Equal(PermitStatus.SUBMITTED, result.Permit!.Status);
    }

    [Fact]
    public async Task Submit_WhenNotDraft_ReturnsFailed()
    {
        var permit = new Permit { Id = Guid.NewGuid(), Status = PermitStatus.SUBMITTED };
        _repoMock.Setup(r => r.GetByIdAsync(permit.Id)).ReturnsAsync(permit);

        var svc = new PermitWorkflowService(_repoMock.Object, _auditMock.Object);
        var result = await svc.SubmitAsync(permit.Id);

        Assert.False(result.Success);
    }

    [Theory]
    [InlineData("APPROVED", PermitStatus.APPROVED)]
    [InlineData("REJECTED", PermitStatus.REJECTED)]
    [InlineData("ESCALATED", PermitStatus.ESCALATED)]
    public async Task Review_ValidDecision_ChangesStatus(string decision, PermitStatus expected)
    {
        var permit = new Permit { Id = Guid.NewGuid(), Status = PermitStatus.UNDER_REVIEW };
        _repoMock.Setup(r => r.GetByIdAsync(permit.Id)).ReturnsAsync(permit);
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<Permit>())).ReturnsAsync(permit);

        var svc = new PermitWorkflowService(_repoMock.Object, _auditMock.Object);
        var result = await svc.ReviewAsync(permit.Id, new ReviewRequest(decision, null));

        Assert.True(result.Success);
        Assert.Equal(expected, result.Permit!.Status);
    }
}
