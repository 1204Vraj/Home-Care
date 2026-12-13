using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/customer")]
    [ApiController]
    public class CustomerController(ICustomerService otpService) : BaseController
    {
        [HttpPost("otp/send")]
        public async Task<IActionResult> SendOtpAsync([FromBody] SendOtpDto request)
        {
            await otpService.SendOtpAsync(request.Email);
            return SuccessResponse<object>(null!, ApiMessages.OtpSentSuccessfully);
        }

        [HttpPost("otp/verify")]
        public async Task<IActionResult> VerifyOtpAsync([FromBody] VerifyOtpDto request)
        {
            CustomerAuthResponseDto? result = await otpService.VerifyOtpAndSignInAsync(request.Email, request.Otp, request.Name);

            if (result == null)
                return UnauthorizedResponse(ApiMessages.InvalidOrExpiredOtp);

            return SuccessResponse(result, ApiMessages.OtpVerifiedSuccessfully);
        }

        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshTokenAsync()
        {
            CustomerAuthResponseDto? result = await otpService.RefreshTokenAsync();

            if (result == null)
                return UnauthorizedResponse(ApiMessages.InvalidOrExpiredRefreshToken);

            return SuccessResponse(result, ApiMessages.TokenRefreshedSuccessfully);
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            otpService.Logout();
            return SuccessResponse<object>(null!, ApiMessages.LoggedOutSuccessfully);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpGet("profile")]
        public async Task<IActionResult> GetCustomerProfile()
        {
            int customerId = GetCustomerId();
            CustomerProfileResponse result = await otpService.GetCustomerProfile(customerId);
            return SuccessResponse(result, ApiMessages.ProfileFetchedSuccessfully);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPut("phone")]
        public async Task<IActionResult> UpdatePhone([FromBody] UpdatePhoneRequest request)
        {
            int customerId = GetCustomerId();
            await otpService.UpdatePhone(customerId, request.ContactNumber);
            return SuccessResponse<object>(null!, ApiMessages.PhoneUpdatedSuccessfully);
        }
    }
}