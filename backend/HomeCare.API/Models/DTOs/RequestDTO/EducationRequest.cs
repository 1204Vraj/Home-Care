using System.ComponentModel.DataAnnotations;
namespace HomeCare.API.Models.DTOs
{
    public class EducationRequest
    {
        [Required(ErrorMessage = "School/College name is required.")]
        [MaxLength(200, ErrorMessage = "School/College name cannot exceed 200 characters.")]
        public string SchoolName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Passing year is required.")]
        [Range(1900, 2100, ErrorMessage = "Please enter a valid passing year.")]
        public int PassingYear { get; set; }

        [Required(ErrorMessage = "Marks are required.")]
        [Range(0, 100, ErrorMessage = "Marks must be between 0 and 100.")]
        public decimal Marks { get; set; }
    }
}