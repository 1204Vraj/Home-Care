using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerExperience : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        [MaxLength(200)]
        public required string CompanyName { get; set; }

        [Required]
        [MaxLength(100)]
        public required string Role { get; set; }

        [Required]
        public DateTime FromDate { get; set; }

        public DateTime? ToDate { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }
    }
}