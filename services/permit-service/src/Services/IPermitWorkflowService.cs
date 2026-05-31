using PermitService.Models;

namespace PermitService.Services;

public interface IPermitWorkflowService
{
    Task<Permit?> GetByIdAsync(Guid id);
    Task<Permit> CreateDraftAsync(CreatePermitRequest request);
    Task<WorkflowResult> SubmitAsync(Guid id);
    Task<WorkflowResult> ReviewAsync(Guid id, ReviewRequest request);
    Task<IEnumerable<Permit>> ListAsync(PermitStatus? status, int page);
}
