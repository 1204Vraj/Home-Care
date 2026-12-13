using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
using HomeCare.API.Models.Enums;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartner : BaseEntity
    {
        [Required]
        public Guid ExternalId { get; set; } = Guid.NewGuid();

        [Required]
        [MaxLength(150)]
        public required string FullName { get; set; }

        [Required]
        public required DateTime Dob { get; set; }

        [Required]
        public required Gender Gender { get; set; }

        [Required]
        [Phone]
        [MaxLength(15)]
        public required string Mobile { get; set; }

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public required string Email { get; set; }

        [Required]
        public required int ServiceTypeId { get; set; }

        [ForeignKey("ServiceTypeId")]
        public ServiceType? ServiceType { get; set; }

        [Required]
        [MaxLength(300)]
        public required string PermanentAddress { get; set; }

        [MaxLength(300)]
        public string? ResidentialAddress { get; set; }

        public string? ProfileImageUrl { get; set; }
        public PartnerStatus Status { get; set; } = PartnerStatus.Pending;
        public ICollection<Booking> Bookings { get; set; } = [];
        public ICollection<ServicePartnerEducation> Educations { get; set; } = [];
        public ICollection<ServicePartnerExperience> Experiences { get; set; } = [];
        public ICollection<ServicePartnerSkill> Skills { get; set; } = [];
        public ICollection<ServicePartnerService> Services { get; set; } = [];
        public ICollection<ServicePartnerLanguage> Languages { get; set; } = [];
        public ICollection<ServicePartnerDocument> Documents { get; set; } = [];
    }
}