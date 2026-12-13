using System.ComponentModel.DataAnnotations;
namespace HomeCare.API.Models.DTOs
{
    public class ExperienceRequest
    {
        [Required(ErrorMessage = "Company name is required.")]
        [MaxLength(200, ErrorMessage = "Company name cannot exceed 200 characters.")]
        public string CompanyName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Role is required.")]
        [MaxLength(100, ErrorMessage = "Role cannot exceed 100 characters.")]
        public string Role { get; set; } = string.Empty;

        [Required(ErrorMessage = "From date is required.")]
        public DateTime FromDate { get; set; }

        public DateTime? ToDate { get; set; }
    }
}