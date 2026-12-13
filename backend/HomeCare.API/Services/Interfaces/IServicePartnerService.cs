using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Entities;

namespace HomeCare.API.Services.Interfaces
{
    public interface IServicePartnerService : IGenericService<ServicePartner>
    {
        Task<RegisterServicePartnerResponse> RegisterAsync(RegisterServicePartnerRequest request);
        Task<ServicePartnerDetailResponse?> GetByIdAsync(int id);
        Task<(bool Success, string Message)> ApproveAsync(int id);
        Task<(bool Success, string Message)> RejectAsync(int id);
        Task<(bool Success, string Message)> DeactivateAsync(int id);
        Task<(bool Success, string Message)> ReactivateAsync(int id);
    }
}