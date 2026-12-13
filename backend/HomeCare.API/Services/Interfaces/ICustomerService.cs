using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;

namespace HomeCare.API.Services.Interfaces
{
    public interface ICustomerService
    {
        Task SendOtpAsync(string email);
        Task<CustomerAuthResponseDto?> VerifyOtpAndSignInAsync(string email, string code, string? name);
        Task<CustomerAuthResponseDto?> RefreshTokenAsync();
        Task<CustomerProfileResponse> GetCustomerProfile(int customerId);
        Task UpdatePhone(int customerId, string contactNumber);
        void Logout();
    }
}
