using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.DTOs
{
    public class RegisterServicePartnerRequest
    {
        public IFormFile? ProfileImage { get; set; }

        [Required(ErrorMessage = "Full name is required.")]
        [MaxLength(150, ErrorMessage = "Full name cannot exceed 150 characters.")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Date of birth is required.")]
        public DateTime Dob { get; set; }

        [Required(ErrorMessage = "Gender is required.")]
        public Gender Gender { get; set; }

        [Required(ErrorMessage = "Mobile number is required.")]
        [MaxLength(15, ErrorMessage = "Mobile number cannot exceed 15 characters.")]
        public string Mobile { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
        [MaxLength(150, ErrorMessage = "Email cannot exceed 150 characters.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please select a service type.")]
        [Range(1, int.MaxValue, ErrorMessage = "Please select a valid service type.")]
        public int ServiceTypeId { get; set; }

        [Required(ErrorMessage = "Permanent address is required.")]
        [MaxLength(300, ErrorMessage = "Permanent address cannot exceed 300 characters.")]
        public string PermanentAddress { get; set; } = string.Empty;

        [MaxLength(300, ErrorMessage = "Residential address cannot exceed 300 characters.")]
        public string? ResidentialAddress { get; set; }
        public List<EducationRequest> Educations { get; set; } = [];
        public List<ExperienceRequest> Experiences { get; set; } = [];
        public List<LanguageRequest> Languages { get; set; } = [];
        public List<int> SkillCategoryIds { get; set; } = [];
        public List<int> ServiceSubCategoryIds { get; set; } = [];

        public List<IFormFile> Documents { get; set; } = [];
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public Guid? ExternalId { get; set; }
    }
}