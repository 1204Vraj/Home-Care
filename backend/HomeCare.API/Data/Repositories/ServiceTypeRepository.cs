using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories;

public class ServiceTypeRepository : GenericRepository<ServiceType>, IServiceTypeRepository
{
    public ServiceTypeRepository(AppDbContext context) : base(context) { }

    public async Task<bool> IsNameUniqueAsync(string name, int? excludeId = null)
    {
        IQueryable<ServiceType> query = _dbSet.Where(s => s.Name.ToLower() == name.ToLower() && !s.IsDeleted);

        if (excludeId.HasValue)
            query = query.Where(s => s.Id != excludeId.Value);

        return !await query.AnyAsync();
    }

    public async Task<ServiceType?> GetDeletedByNameAsync(string name) =>
        await _dbSet
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(s => s.Name.ToLower() == name.ToLower() && s.IsDeleted);
}