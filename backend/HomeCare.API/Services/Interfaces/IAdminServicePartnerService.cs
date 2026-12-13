using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminServicePartnerService
    {
        Task<PagedResult<ServicePartnerListDto>> GetServicePartners(GetServicePartnersRequest request);
        Task ToggleServicePartnerStatus(int id, PartnerStatus status);
        Task DeleteServicePartner(int id);
        Task<PagedResult<PartnerAssignedServiceDto>> GetAssignedServicesAsync(int partnerId, GetPartnerAssignedServicesRequest request);
    }
}