using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

public interface ISubCategoryService
{
    Task<PagedResult<SubCategory>> GetSubCategories(int categoryId, PageRequest pageRequest);
    Task AddSubCategory(CreateSubCategoryRequestDto dto);
    Task DeleteSubCategory(int id);
}
