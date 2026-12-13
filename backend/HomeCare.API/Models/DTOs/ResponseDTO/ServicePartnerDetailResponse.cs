using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.DTOs
{
    public class ServicePartnerDetailResponse
    {
        public int Id { get; set; }
        public Guid ExternalId { get; set; }
        public string DisplayId => Id.ToString("D3");

        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Mobile { get; set; } = string.Empty;
        public DateTime Dob { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string PermanentAddress { get; set; } = string.Empty;
        public string? ResidentialAddress { get; set; }
        public string? ProfileImageUrl { get; set; }
        public string Status { get; set; }
        public string ServiceTypeName { get; set; } = string.Empty;

        public List<EducationResponse> Educations { get; set; } = [];
        public List<ExperienceResponse> Experiences { get; set; } = [];
        public List<SkillResponse> Skills { get; set; } = [];
        public List<ServiceOfferedResponse> ServicesOffered { get; set; } = [];
        public List<LanguageResponse> Languages { get; set; } = [];
        public List<DocumentResponse> Documents { get; set; } = [];

        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}