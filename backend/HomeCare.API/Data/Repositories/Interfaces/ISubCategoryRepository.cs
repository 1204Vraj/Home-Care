using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;

public interface ISubCategoryRepository : IGenericRepository<SubCategory>
{
    Task<IEnumerable<SubCategory>> GetByCategoryIdAsync(int categoryId);
    Task<bool> ExistsAsync(string name, int categoryId);
    Task<SubCategory?> GetDeletedAsync(string name, int categoryId);
    Task SoftDeleteAllByCategoryAsync(int categoryId);

    Task SoftDeleteAllBySubCategoryAsync(int SubCategoryId);
}
