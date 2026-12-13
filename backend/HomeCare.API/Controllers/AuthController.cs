using HomeCare.API.Models.DTOs;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Common.Constants;
using HomeCare.API.Exceptions;
using HomeCare.API.Helpers.Constants;

namespace HomeCare.API.Controllers
{
    [ApiController]
    [Route("api/admin")]
    public class AuthController : BaseController
    {
        private readonly IAuthService _authService;
        private readonly IConfiguration _configuration;

        public AuthController(IAuthService authService, IConfiguration configuration)
        {
            _authService = authService;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto model)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            string? token = await _authService.LoginAsync(model.Email, model.Password);
           

            if (token == null)
                throw new BadRequestException(ApiMessages.InvalidCredentials);
            Response.Cookies.Append(AuthConstants.AdminAccessTokenCookie, token, new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddMinutes(
                    Convert.ToDouble(
                        _configuration["JwtSettings:DurationInMinutes"] ?? "60"
                    )
                )
            });

            return SuccessResponse<object>(null!, ApiMessages.LoginSuccessful);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete(AuthConstants.AdminAccessTokenCookie, new CookieOptions
            {
                Path = "/"
            });
            return SuccessResponse<object>(null!, ApiMessages.LoggedOutSuccessfully);
        }

    }

}