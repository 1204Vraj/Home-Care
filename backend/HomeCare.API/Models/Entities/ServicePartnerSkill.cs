using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerSkill : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        public int CategoryId { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }

        [ForeignKey("CategoryId")]
        public Category? Category { get; set; }
    }
}