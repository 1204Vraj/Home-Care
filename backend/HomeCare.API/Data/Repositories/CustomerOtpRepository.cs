using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories
{
    public class CustomerOtpRepository(AppDbContext dbContext)
        : GenericRepository<CustomerOtp>(dbContext), ICustomerOtpRepository
    {
        public async Task<CustomerOtp?> GetValidOtpAsync(string email, string hashedCode)
        {
            return await FirstOrDefaultAsync(x =>
                x.Email == email &&
                x.Code == hashedCode &&
                !x.IsUsed &&
                x.ExpiryAt >= DateTime.UtcNow
            );
        }

        public async Task<CustomerOtp?> GetByRefreshTokenAsync(string hashedRefreshToken)
        {
            return await FirstOrDefaultAsync(x =>
                x.RefreshTokenHash == hashedRefreshToken &&
                x.RefreshTokenExpiryAt >= DateTime.UtcNow
            );
        }
    }
}