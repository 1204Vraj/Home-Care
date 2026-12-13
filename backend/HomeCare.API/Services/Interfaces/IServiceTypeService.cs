using HomeCare.API.DTOs.ServiceType;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces;

public interface IServiceTypeService
{
    Task<PagedResult<ServiceTypeResponseDto>> GetAllAsync(string baseUrl, PageRequest pageRequest);
    Task<ServiceTypeResponseDto?> GetByIdAsync(int id, string baseUrl);
    Task<(bool Success, string Message, ServiceTypeResponseDto? Data)> CreateAsync(
        CreateServiceTypeRequest request,
        string baseUrl
    );
    Task<(bool Success, string Message, ServiceTypeResponseDto? Data)> UpdateAsync(
        int id,
        UpdateServiceTypeRequest request,
        string baseUrl
    );
    Task<(bool Success, string Message)> DeleteAsync(int id);
}
