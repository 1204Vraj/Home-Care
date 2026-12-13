using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class ChangePasswordDto
{
    [Required(ErrorMessage = "Current password is required")]
        public required string CurrentPassword { get; set; }

        [Required(ErrorMessage = "New password is required")]
        [MinLength(8, ErrorMessage = "Password must be at least 8 characters")]
        [MaxLength(15, ErrorMessage = "Password must not exceed 15 characters")]
        public required string NewPassword { get; set; }

}
}