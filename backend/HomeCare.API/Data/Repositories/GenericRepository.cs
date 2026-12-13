using Microsoft.EntityFrameworkCore;
using HomeCare.API.Data.Repositories.Interfaces;
using System.Linq.Expressions;
using HomeCare.API.Common.Constants;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Common;
using Microsoft.EntityFrameworkCore.Metadata;

namespace HomeCare.API.Data.Repositories
{
    public class GenericRepository<T> : IGenericRepository<T> where T : class
    {
        private readonly AppDbContext _context;
        protected readonly DbSet<T> _dbSet;
        private readonly bool _hasSoftDelete;

        public GenericRepository(AppDbContext context)
        {
            _context = context;
            _dbSet = _context.Set<T>();

            IEntityType? entityType = _context.Model.FindEntityType(typeof(T));
            _hasSoftDelete = entityType?.FindProperty("IsDeleted") != null;
        }

        public async Task<IEnumerable<T>> GetAllAsync()
        {
            if (_hasSoftDelete)
            {
                return await _dbSet.Where(e => !EF.Property<bool>(e, "IsDeleted")).ToListAsync();
            }
            return await _dbSet.ToListAsync();
        }

        public async Task<T?> GetByIdAsync(int id)
        {
            if (_hasSoftDelete)
            {
                return await _dbSet.Where(e => !EF.Property<bool>(e, "IsDeleted") && EF.Property<int>(e, "Id") == id).FirstOrDefaultAsync();
            }
            return await _dbSet.FindAsync(id);
        }

        public async Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate)
        {
            if (_hasSoftDelete)
                return await _dbSet.Where(e => !EF.Property<bool>(e, "IsDeleted")).FirstOrDefaultAsync(predicate);

            return await _dbSet.FirstOrDefaultAsync(predicate);
        }

        public async Task<T?> SingleOrDefaultAsync(Expression<Func<T, bool>> predicate)
        {
            if (_hasSoftDelete)
                return await _dbSet.Where(e => !EF.Property<bool>(e, "IsDeleted")).SingleOrDefaultAsync(predicate);

            return await _dbSet.SingleOrDefaultAsync(predicate);
        }
        public async Task AddAsync(T entity)
        {
            await _dbSet.AddAsync(entity);
        }

        public void Update(T entity)
        {
            _dbSet.Update(entity);
        }

        public void Delete(T entity)
        {
            _dbSet.Remove(entity);
        }

        public async Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate)
        {
            if (_hasSoftDelete)
                return await _dbSet.Where(e => !EF.Property<bool>(e, "IsDeleted")).AnyAsync(predicate);

            return await _dbSet.AnyAsync(predicate);
        }

        public async Task<PagedResult<TResult>> GetPagedAsync<TResult>(
            Expression<Func<T, bool>>? predicate,
            Expression<Func<T, TResult>> selector,
            PageRequest pageRequest,
            Func<IQueryable<T>, IQueryable<T>>? includes = null)
        {
            IQueryable<T> query = _dbSet.AsQueryable();

            if (includes != null)
                query = includes(query);

            if (predicate != null)
                query = query.Where(predicate);

            if (_hasSoftDelete)
                query = query.Where(e => !EF.Property<bool>(e, "IsDeleted"));

            string sortBy = string.IsNullOrWhiteSpace(pageRequest.SortBy)
                ? nameof(BaseEntity.Id)
                : pageRequest.SortBy;

            bool isDesc = pageRequest.SortDirection?.ToLower() == SystemConstants.Desc;

            query = isDesc
                ? query.OrderByDescending(e => EF.Property<object>(e, sortBy))
                : query.OrderBy(e => EF.Property<object>(e, sortBy));

            int totalCount = await query.CountAsync();

            int pageNumber = pageRequest.PageNumber <= 0 ? 1 : pageRequest.PageNumber;
            int pageSize = pageRequest.PageSize <= 0 ? 10 : pageRequest.PageSize;

            query = query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize);

            List<TResult> items = await query.Select(selector).ToListAsync();

            return new PagedResult<TResult>
            {
                Items = items,
                TotalCount = totalCount
            };
        }



        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }


    }
}