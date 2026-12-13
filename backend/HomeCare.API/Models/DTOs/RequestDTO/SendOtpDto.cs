using System.ComponentModel.DataAnnotations;
using HomeCare.API.Common.Constants;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class SendOtpDto
    {
        [Required(ErrorMessage = ApiMessages.EmailRequired)]
        [EmailAddress(ErrorMessage = ApiMessages.InvalidEmail)]
        public string Email { get; set; } = null!;
    }
}