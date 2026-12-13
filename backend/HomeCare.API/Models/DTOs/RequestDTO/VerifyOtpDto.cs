using System.ComponentModel.DataAnnotations;
using HomeCare.API.Common.Constants;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class VerifyOtpDto
    {
        [Required(ErrorMessage = ApiMessages.EmailRequired)]
        [EmailAddress(ErrorMessage = ApiMessages.InvalidEmail)]
        public string Email { get; set; } = null!;

        [Required(ErrorMessage = ApiMessages.OtpRequired)]
        [StringLength(4, MinimumLength = 4, ErrorMessage = ApiMessages.OtpDigitLimit)]
        public string Otp { get; set; } = null!;

        [MaxLength(150, ErrorMessage = ApiMessages.NameCharLimit)]
        public string? Name { get; set; }
    }
}