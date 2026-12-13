using HomeCare.API.Models.DTOs.ResponseDTO;

namespace HomeCare.API.Services.Interfaces
{
    public interface ICustomerOtpService
    {
        Task SendOtpAsync(string email);
        Task<CustomerAuthResponseDto?> VerifyOtpAsync(string email, string code, string? name);
        Task<CustomerAuthResponseDto?> RefreshTokenAsync();
        void Logout();
    }
}
