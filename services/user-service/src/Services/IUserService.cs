using UserService.Models;

namespace UserService.Services;

public interface IUserService
{
    Task<User?> GetByIdAsync(Guid id);
    Task<IEnumerable<User>> ListAsync(UserRole? role, int page);
    Task<User> CreateAsync(CreateUserRequest request);
    Task<User?> UpdateRoleAsync(Guid id, UpdateRoleRequest request);
    Task DeactivateAsync(Guid id);
}
