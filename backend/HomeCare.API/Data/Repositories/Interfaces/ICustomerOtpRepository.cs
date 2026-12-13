using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface ICustomerOtpRepository : IGenericRepository<CustomerOtp>
    {
        Task<CustomerOtp?> GetValidOtpAsync(string email, string hashedCode);
        Task<CustomerOtp?> GetByRefreshTokenAsync(string hashedRefreshToken);
    }
}