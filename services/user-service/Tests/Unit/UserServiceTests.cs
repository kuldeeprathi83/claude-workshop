using Moq;
using UserService.Models;
using UserService.Repositories;
using UserService.Services;
using Xunit;

namespace UserService.Tests.Unit;

public class UserServiceTests
{
    private readonly Mock<IUserRepository> _repoMock = new();

    [Fact]
    public async Task GetById_ExistingUser_ReturnsUser()
    {
        var user = new User { Id = Guid.NewGuid(), FullName = "Rahul Sharma", Role = UserRole.APPLICANT };
        _repoMock.Setup(r => r.GetByIdAsync(user.Id)).ReturnsAsync(user);

        var svc = new UserServiceImpl(_repoMock.Object);
        var result = await svc.GetByIdAsync(user.Id);

        Assert.NotNull(result);
        Assert.Equal("Rahul Sharma", result.FullName);
    }

    [Fact]
    public async Task GetById_NonExistent_ReturnsNull()
    {
        _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<Guid>())).ReturnsAsync((User?)null);
        var svc = new UserServiceImpl(_repoMock.Object);
        Assert.Null(await svc.GetByIdAsync(Guid.NewGuid()));
    }

    [Fact]
    public async Task UpdateRole_ValidUser_UpdatesRole()
    {
        var user = new User { Id = Guid.NewGuid(), Role = UserRole.APPLICANT };
        _repoMock.Setup(r => r.GetByIdAsync(user.Id)).ReturnsAsync(user);
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<User>())).ReturnsAsync(user);

        var svc = new UserServiceImpl(_repoMock.Object);
        var result = await svc.UpdateRoleAsync(user.Id, new UpdateRoleRequest(UserRole.REVIEWER, "Urban Development"));

        Assert.NotNull(result);
        Assert.Equal(UserRole.REVIEWER, result.Role);
    }

    [Fact]
    public async Task Deactivate_SetsIsActiveFalse()
    {
        var user = new User { Id = Guid.NewGuid(), IsActive = true };
        _repoMock.Setup(r => r.GetByIdAsync(user.Id)).ReturnsAsync(user);
        _repoMock.Setup(r => r.UpdateAsync(It.IsAny<User>())).ReturnsAsync(user);

        var svc = new UserServiceImpl(_repoMock.Object);
        await svc.DeactivateAsync(user.Id);

        _repoMock.Verify(r => r.UpdateAsync(It.Is<User>(u => !u.IsActive)), Times.Once);
    }
}
