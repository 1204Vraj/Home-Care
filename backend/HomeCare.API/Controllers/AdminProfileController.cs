using System.Security.Claims;
using HomeCare.API.Common.Constants;
using HomeCare.API.Exceptions;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    [ApiController]
    [Route("api/admin")]
    public class AdminProfileController : BaseController
    {
        private readonly IAdminProfileService _service;

        public AdminProfileController(IAdminProfileService service)
        {
            _service = service;
        }

        private int GetUserId()
        {
            string? idClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrWhiteSpace(idClaim) || !int.TryParse(idClaim, out int userId))
                throw new BadRequestException("Invalid or missing user identity claim");

            return userId;
        }


        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            return SuccessResponse(await _service.GetProfile(GetUserId()));
        }

        [HttpPut("contact-info")]
        public async Task<IActionResult> UpdateContact([FromBody] UpdateContactDto dto)
        {
            await _service.UpdateContact(GetUserId(), dto);
            return SuccessResponse<object?>(null, ApiMessages.ContactInfoUpdated);
        }

        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            await _service.ChangePassword(GetUserId(), dto);
            return SuccessResponse<object?>(null, ApiMessages.PasswordChanged);
        }

        [HttpPost("upload-photo")]
        public async Task<IActionResult> UploadPhoto(IFormFile? file)
        {
            string url = await _service.UploadProfilePhoto(GetUserId(), file!);
            return SuccessResponse(new { url }, ApiMessages.PhotoUploaded);
        }


        [HttpDelete("delete-photo")]
        public async Task<IActionResult> DeletePhoto()
        {
            await _service.DeleteProfilePhoto(GetUserId());
            return SuccessResponse<object?>(null, ApiMessages.PhotoDeleted);
        }


    }
}