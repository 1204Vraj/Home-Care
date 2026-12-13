using HomeCare.API.Data;
using HomeCare.API.Data.Repositories;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

public class CategoryRepository : GenericRepository<Category>, ICategoryRepository
{
    private readonly AppDbContext _context;

    public CategoryRepository(AppDbContext context)
        : base(context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Category>> GetByServiceTypeIdAsync(int serviceTypeId)
    {
        return await _context.Categories.Where(c => c.ServiceTypeId == serviceTypeId).ToListAsync();
    }

    public async Task<bool> ExistsAsync(string name, int serviceTypeId)
    {
        return await _context.Categories.AnyAsync(c =>
            c.Name == name && c.ServiceTypeId == serviceTypeId && !c.IsDeleted
        );
    }

    public async Task<Category?> GetDeletedAsync(string name, int serviceTypeId)
    {
        return await _context
            .Categories.IgnoreQueryFilters()
            .FirstOrDefaultAsync(c =>
                c.Name == name && c.ServiceTypeId == serviceTypeId && c.IsDeleted
            );
    }

    public async Task SoftDeleteAllByServiceTypeAsync(int serviceTypeId)
    {
        List<Category> categories = await _context
            .Categories.Where(c => c.ServiceTypeId == serviceTypeId && !c.IsDeleted)
            .ToListAsync();

        DateTime now = DateTime.UtcNow;
        List<int> categoryIds = categories.Select(c => c.Id).ToList();

        List<SubCategory> subCategories = await _context
            .SubCategories.Where(sc => categoryIds.Contains(sc.CategoryId) && !sc.IsDeleted)
            .ToListAsync();
        List<int> subcategoryIds = subCategories.Select(s => s.Id).ToList();

        List<Service> services = await _context
            .Services.Where(s => subcategoryIds.Contains(s.ServiceSubCategoryId) && !s.IsDeleted)
            .ToListAsync();

        foreach (SubCategory subCategory in subCategories)
        {
            subCategory.IsDeleted = true;
            subCategory.UpdatedAt = now;
        }

        foreach (Category category in categories)
        {
            category.IsDeleted = true;
            category.UpdatedAt = now;
        }

        foreach (Service service in services)
        {
            service.IsDeleted = true;
            service.UpdatedAt = now;
        }
    }
}
