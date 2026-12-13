using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories
{
    public class CustomerRepository(AppDbContext dbContext)
        : GenericRepository<Customer>(dbContext), ICustomerRepository
    {
    }
}