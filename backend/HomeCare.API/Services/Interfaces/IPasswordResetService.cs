using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;

namespace HomeCare.API.Services.Interfaces
{
    public interface IPasswordResetService
    {
        Task ForgotPasswordAsync(ForgotPasswordRequestDto dto);
        Task<ValidateResetTokenResponseDto> ValidateResetTokenAsync(string token);
        Task ResetPasswordAsync(ResetPasswordRequestDto dto);
    }
}
