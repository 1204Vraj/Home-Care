using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
using HomeCare.API.Models.Enums;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerLanguage : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        public Language Language { get; set; }

        [Required]
        public Proficiency Proficiency { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }
    }
}