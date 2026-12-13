using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerEducation : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        [MaxLength(200)]
        public required string SchoolName { get; set; }

        [Required]
        [Range(1900, 2100)]
        public int PassingYear { get; set; }

        [Required]
        [Range(0, 100)]
        public decimal Marks { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }
    }
}