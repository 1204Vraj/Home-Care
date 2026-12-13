using HomeCare.API.Models;
using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories.Interfaces;

public interface IServiceTypeRepository : IGenericRepository<ServiceType>
{
    Task<bool> IsNameUniqueAsync(string name, int? excludeId = null);
    new Task AddAsync(ServiceType entity);
    Task<ServiceType?> GetDeletedByNameAsync(string name);
}