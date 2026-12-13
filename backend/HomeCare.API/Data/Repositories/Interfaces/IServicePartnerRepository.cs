using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IServicePartnerRepository : IGenericRepository<ServicePartner>
    {
        Task<bool> EmailExistsAsync(string email);
        Task<bool> MobileExistsAsync(string mobile);
        Task<ServicePartner?> GetByIdWithAllAsync(int id);
        Task<PagedResult<AvailableExpertResponseDto>> GetAvailableExpertsAsync(int serviceId, int pageNumber, int pageSize);
    }
}