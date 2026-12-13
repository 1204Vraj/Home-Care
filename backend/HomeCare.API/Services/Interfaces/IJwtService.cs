using HomeCare.API.Models.Entities;

namespace HomeCare.API.Services.Interfaces
{
    public interface IJwtService
    {
        string GenerateToken(Admin admin);
        string GenerateCustomerToken(Customer customer);
        string GenerateRefreshToken();
    }
}
