using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IServiceService
    {
        Task<int> CreateAsync(CreateServiceRequestDto dto, List<IFormFile>? images);

        Task UpdateAsync(int id, UpdateServiceRequestDto dto, List<IFormFile>? images);

        Task<ServiceResponseDto> GetByIdAsync(int id, string baseUrl = "");

        Task<PagedResult<ServiceResponseDto>> GetAllAsync(ServiceFilterRequest filter, string baseUrl = "");

        Task<List<ServiceResponseDto>> GetServicesBySubCategoryAsync(int subCategoryId, string baseUrl = "");

        Task<List<ServiceResponseDto>> GetServicesByServiceTypeAsync(int serviceTypeId, string baseUrl);

        Task DeleteAsync(int id);

        Task ToggleAvailabilityAsync(int id);

        Task UpdateAvailabilityAsync(int id, bool isActive);

        Task<PagedResult<ServiceResponseDto>> GetServicesBySubCategoryPagedAsync(
            int subCategoryId,
            PageRequest pageRequest,
            string baseUrl = "");

        Task<PagedResult<ServiceResponseDto>> GetServicesByCategoryPagedAsync(int categoryId, PageRequest pageRequest, string baseUrl = "");

    }
}