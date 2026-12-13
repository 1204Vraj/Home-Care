using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

public interface ICategoryService
{
    Task<PagedResult<Category>> GetCategories(int serviceTypeId, PageRequest pageRequest);
    Task AddCategory(CreateCategoryRequestDto dto);
    Task DeleteCategory(int id);
}