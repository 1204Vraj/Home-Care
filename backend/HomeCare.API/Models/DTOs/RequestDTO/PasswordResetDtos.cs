using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class ForgotPasswordRequestDto
    {
        public required string Email { get; set; }
    }

    public class ResetPasswordRequestDto
    {
        public required string Token { get; set; }

        [Required]
        [MinLength(8)]
        [MaxLength(15)]
        [RegularExpression(
            @"^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&]).{8,15}$",
            ErrorMessage = "Password must be 8-15 characters and include alphanumeric and special characters."
        )]
        public required string NewPassword { get; set; }
    }

    public class ValidateResetTokenRequestDto
    {
        public required string Token { get; set; }
    }
}
