using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class ServiceRepository(AppDbContext context)
        : GenericRepository<Service>(context),
            IServiceRepository
    {
        private readonly AppDbContext _context = context;

        public async Task<List<Service>> GetBySubCategory(int subCategoryId)
        {
            return await _context
                .Services.AsNoTracking()
                .Include(x => x.ServiceImages.Where(si => !si.IsDeleted))
                .Include(x => x.SubCategory)
                .Where(s => s.ServiceSubCategoryId == subCategoryId && !s.IsDeleted)
                .OrderBy(s => s.ServiceName)
                .ToListAsync();
        }

        public async Task<Service?> GetServiceWithImages(int id)
        {
            return await _context
                .Services.AsNoTracking()
                .Include(x => x.ServiceImages.Where(si => !si.IsDeleted))
                .Include(x => x.SubCategory)
                    .ThenInclude(sc => sc.Category)
                        .ThenInclude(c => c.ServiceType)
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        }
        public async Task<List<Service>> GetByServiceTypeAsync(int serviceTypeId)
        {
            return await _context
                .Services.AsNoTracking()
                .Include(s => s.SubCategory)
                    .ThenInclude(sc => sc.Category)
                .Where(s => !s.IsDeleted && s.SubCategory.Category.ServiceTypeId == serviceTypeId)
                .OrderBy(s => s.ServiceName)
                .ToListAsync();
        }

        public async Task<PagedResult<Service>> GetPagedWithFiltersAsync(ServiceFilterRequest filter)
        {
            IQueryable<Service> query = _context.Services
                .Include(x => x.ServiceImages.Where(si => !si.IsDeleted))
                .Include(x => x.SubCategory)
                    .ThenInclude(sc => sc.Category)
                        .ThenInclude(c => c.ServiceType)
                .Where(x => !x.IsDeleted
                         && !x.SubCategory.IsDeleted
                         && !x.SubCategory.Category.IsDeleted
                         && !x.SubCategory.Category.ServiceType.IsDeleted);

            if (filter.ServiceTypeId.HasValue)
                query = query.Where(x =>
                    x.SubCategory.Category.ServiceTypeId == filter.ServiceTypeId.Value);

            if (filter.SubCategoryId.HasValue)
                query = query.Where(x => x.ServiceSubCategoryId == filter.SubCategoryId.Value);

            if (filter.MinPrice.HasValue)
                query = query.Where(x => x.Price >= filter.MinPrice.Value);

            if (filter.MaxPrice.HasValue)
                query = query.Where(x => x.Price <= filter.MaxPrice.Value);

            if (filter.IsActive.HasValue)
                query = query.Where(x => x.IsActive == filter.IsActive.Value);

            if (filter.Commission.HasValue)
                query = query.Where(x => x.Commission == filter.Commission.Value);

            if (!string.IsNullOrWhiteSpace(filter.Search))
            {
                string term = filter.Search.Trim().ToLower();
                query = query.Where(x => x.ServiceName.ToLower().Contains(term));
            }

            bool isDesc = filter.SortDirection?.ToLower() == SystemConstants.Desc;

            query = (filter.SortBy?.ToLower()) switch
            {
                "id" => isDesc ? query.OrderByDescending(x => x.Id) : query.OrderBy(x => x.Id),
                "price" => isDesc
                    ? query.OrderByDescending(x => x.Price)
                    : query.OrderBy(x => x.Price),
                "commission" => isDesc
                    ? query.OrderByDescending(x => x.Commission)
                    : query.OrderBy(x => x.Commission),
                "durationminutes" => isDesc
                    ? query.OrderByDescending(x => x.DurationMinutes)
                    : query.OrderBy(x => x.DurationMinutes),
                "isactive" => isDesc
                    ? query.OrderByDescending(x => x.IsActive)
                    : query.OrderBy(x => x.IsActive),
                _ => isDesc
                    ? query.OrderByDescending(x => x.ServiceName)
                    : query.OrderBy(x => x.ServiceName),
            };

            int pageNumber = filter.PageNumber > 0 ? filter.PageNumber : 1;
            int pageSize = filter.PageSize > 0 ? filter.PageSize : 10;

            int totalCount = await query.CountAsync();

            List<Service> items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<Service> { Items = items, TotalCount = totalCount };
        }

        public async Task<PagedResult<Service>> GetBySubCategoryPagedAsync(
            int subCategoryId,
            PageRequest pageRequest)
        {
            IQueryable<Service> query = _context.Services
                .AsNoTracking()
                .Include(x => x.SubCategory)
                .Where(s => s.ServiceSubCategoryId == subCategoryId && !s.IsDeleted)
                .OrderBy(s => s.ServiceName);

            int totalCount = await query.CountAsync();

            int pageNumber = pageRequest.PageNumber > 0 ? pageRequest.PageNumber : 1;
            int pageSize = pageRequest.PageSize > 0 ? pageRequest.PageSize : 10;

            List<Service> items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<Service>
            {
                Items = items,
                TotalCount = totalCount
            };
        }

        public async Task<PagedResult<Service>> GetByCategoryPagedAsync(
            int categoryId,
            PageRequest pageRequest)
        {
            IQueryable<Service> query = _context.Services
                .AsNoTracking()
                .Include(x => x.SubCategory)
                .Where(s => s.SubCategory.CategoryId == categoryId && !s.IsDeleted)
                .OrderBy(s => s.ServiceName);

            int totalCount = await query.CountAsync();

            int pageNumber = pageRequest.PageNumber > 0 ? pageRequest.PageNumber : 1;
            int pageSize = pageRequest.PageSize > 0 ? pageRequest.PageSize : 10;

            List<Service> items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PagedResult<Service>
            {
                Items = items,
                TotalCount = totalCount
            };
        }
    }
}
