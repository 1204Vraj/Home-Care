using HomeCare.API.Common.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/admin/password")]
    public class PasswordResetController(IPasswordResetService passwordResetService)
        : BaseController
    {
        private readonly IPasswordResetService _passwordResetService = passwordResetService;

        [HttpPost("forgot")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto dto)
        {
            await _passwordResetService.ForgotPasswordAsync(dto);
            return SuccessResponse<object>(null, ApiMessages.PasswordResetLinkSent);
        }

        [HttpGet("validate-token")]
        public async Task<IActionResult> ValidateToken([FromQuery] string token)
        {
            ValidateResetTokenResponseDto result =
                await _passwordResetService.ValidateResetTokenAsync(token);
            return SuccessResponse(result, ApiMessages.RequestSuccessful);
        }

        [HttpPost("reset")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto dto)
        {
            await _passwordResetService.ResetPasswordAsync(dto);
            return SuccessResponse<object>(null, ApiMessages.PasswordResetSuccess);
        }
    }
}
