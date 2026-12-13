using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class AdminRepository : GenericRepository<Admin>, IAdminRepository
    {
        public AdminRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Admin?> GetByEmailAsync(string email)
        {
            return await _dbSet.FirstOrDefaultAsync(a => a.Email == email && !a.IsDeleted);
        }

        public async Task<Admin?> GetByMobileAsync(string mobile)
        {
            return await _dbSet.FirstOrDefaultAsync(a => a.MobileNumber == mobile && !a.IsDeleted);
        }
    }
}