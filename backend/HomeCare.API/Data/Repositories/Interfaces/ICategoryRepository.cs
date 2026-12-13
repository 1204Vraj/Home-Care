using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;

public interface ICategoryRepository : IGenericRepository<Category>
{
    Task<IEnumerable<Category>> GetByServiceTypeIdAsync(int serviceTypeId);
    Task<bool> ExistsAsync(string name, int serviceTypeId);
    Task<Category?> GetDeletedAsync(string name, int serviceTypeId);
    Task SoftDeleteAllByServiceTypeAsync(int serviceTypeId);
}