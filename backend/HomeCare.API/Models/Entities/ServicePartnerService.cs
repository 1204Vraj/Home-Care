using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerService : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        public int SubCategoryId { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }

        [ForeignKey("SubCategoryId")]
        public SubCategory? SubCategory { get; set; }
    }
}