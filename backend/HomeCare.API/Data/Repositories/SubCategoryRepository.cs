using HomeCare.API.Data;
using HomeCare.API.Data.Repositories;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

public class SubCategoryRepository : GenericRepository<SubCategory>, ISubCategoryRepository
{
    private readonly AppDbContext _context;

    public SubCategoryRepository(AppDbContext context)
        : base(context)
    {
        _context = context;
    }

    public async Task<IEnumerable<SubCategory>> GetByCategoryIdAsync(int categoryId)
    {
        return await _context.SubCategories.Where(sc => sc.CategoryId == categoryId).ToListAsync();
    }

    public async Task<bool> ExistsAsync(string name, int categoryId)
    {
        return await _context.SubCategories.AnyAsync(sc =>
            sc.Name == name && sc.CategoryId == categoryId && !sc.IsDeleted
        );
    }

    public async Task<SubCategory?> GetDeletedAsync(string name, int categoryId)
    {
        return await _context
            .SubCategories.IgnoreQueryFilters()
            .FirstOrDefaultAsync(sc =>
                sc.Name == name && sc.CategoryId == categoryId && sc.IsDeleted
            );
    }

    public async Task SoftDeleteAllByCategoryAsync(int categoryId)
    {
        List<SubCategory> subCategories = await _context
            .SubCategories.Where(sc => sc.CategoryId == categoryId && !sc.IsDeleted)
            .ToListAsync();

        DateTime now = DateTime.UtcNow;
        foreach (SubCategory subCategory in subCategories)
        {
            subCategory.IsDeleted = true;
            subCategory.UpdatedAt = now;
        }

        List<int> subcategoryIds = subCategories.Select(s => s.Id).ToList();

        List<Service> services = await _context
            .Services.Where(s => subcategoryIds.Contains(s.ServiceSubCategoryId) && !s.IsDeleted)
            .ToListAsync();

        foreach (Service service in services)
        {
            service.IsDeleted = true;
            service.UpdatedAt = now;
        }
    }

    public async Task SoftDeleteAllBySubCategoryAsync(int subCategoryId)
    {
        List<Service> services = await _context
            .Services.Where(s => s.ServiceSubCategoryId == subCategoryId && !s.IsDeleted)
            .ToListAsync();

        DateTime now = DateTime.UtcNow;
        foreach (Service service in services)
        {
            service.IsDeleted = true;
            service.UpdatedAt = now;
        }
    }
}
