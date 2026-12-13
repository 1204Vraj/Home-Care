using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IServiceRepository
    {
        Task<Service?> GetServiceWithImages(int id);
        Task<List<Service>> GetBySubCategory(int subCategoryId);
        Task<PagedResult<Service>> GetPagedWithFiltersAsync(ServiceFilterRequest filter);
        Task<List<Service>> GetByServiceTypeAsync(int serviceTypeId);
        Task<PagedResult<Service>> GetBySubCategoryPagedAsync(int subCategoryId, PageRequest pageRequest);
        Task<PagedResult<Service>> GetByCategoryPagedAsync(int categoryId, PageRequest pageRequest);
    }
}