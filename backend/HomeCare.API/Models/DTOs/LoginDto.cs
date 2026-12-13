using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs
{
    public class LoginDto
    {
        [Required]
        [EmailAddress]
        public required string Email { get; set; }

        [Required]
        [MinLength(8)]
        [MaxLength(15)]
        [RegularExpression(@"^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&]).{8,15}$",
            ErrorMessage = "Password must be 8-15 characters and include alphanumeric and special characters.")]
        public required string Password { get; set; }
    }
}