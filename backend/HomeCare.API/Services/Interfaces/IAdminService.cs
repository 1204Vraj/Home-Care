using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminService
    {
        Task<PagedResult<AdminListResponse>> GetAdminsAsync(AdminFilterRequest request);
        Task<AdminResponse> GetAdminByIdAsync(int id);
        Task<AdminResponse> CreateAdminAsync(CreateAdminRequest request);
        Task<AdminResponse> UpdateAdminAsync(int id, UpdateAdminRequest request);
        Task DeleteAdminAsync(int id);
    }
}