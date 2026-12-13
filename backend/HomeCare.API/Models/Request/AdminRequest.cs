using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.Request
{
    public class CreateAdminRequest
    {
        public required string Name { get; set; }
        public required string MobileNumber { get; set; }
        public required string Email { get; set; }
        [Required]
        [StringLength(15, MinimumLength = 8)]
        [RegularExpression(
            @"^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()\-_=+\[\]{};':""\\|,.<>\/?]).{8,15}$",
            ErrorMessage = "Password must be 8–15 characters and include letters, numbers, and a special character.")]
        public required string Password { get; set; }
        public required string ConfirmPassword { get; set; }
    }

    public class UpdateAdminRequest
    {
        public required string Name { get; set; }
        public required string MobileNumber { get; set; }
        public required string Email { get; set; }
    }

    public class AdminFilterRequest : PageRequest
    {
        public bool? IsActive { get; set; }
    }
}