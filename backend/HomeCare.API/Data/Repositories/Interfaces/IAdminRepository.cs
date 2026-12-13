using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IAdminRepository : IGenericRepository<Admin>
    {
            Task<Admin?> GetByEmailAsync(string email);
            Task<Admin?> GetByMobileAsync(string mobile);
    }
}