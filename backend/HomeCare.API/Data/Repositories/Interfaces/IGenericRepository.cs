using System.Linq.Expressions;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IGenericRepository<T> where T : class
    {
        // Get All
        Task<IEnumerable<T>> GetAllAsync();

        // Get By Id
        Task<T?> GetByIdAsync(int id);

        Task<T?> FirstOrDefaultAsync(Expression<Func<T, bool>> predicate);
        Task<T?> SingleOrDefaultAsync(Expression<Func<T, bool>> predicate);

        // Add
        Task AddAsync(T entity);
        Task<int> SaveChangesAsync();
        // Update
        void Update(T entity);

        // Delete
        void Delete(T entity);

        Task<bool> ExistsAsync(Expression<Func<T, bool>> predicate);

        // Pagination
        Task<PagedResult<TResult>> GetPagedAsync<TResult>(
        Expression<Func<T, bool>>? predicate,
        Expression<Func<T, TResult>> selector,
        PageRequest pageRequest,
        Func<IQueryable<T>, IQueryable<T>>? includes = null);


    }
}