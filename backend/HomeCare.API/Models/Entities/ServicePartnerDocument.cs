using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
namespace HomeCare.API.Models.Entities
{
    public class ServicePartnerDocument : BaseEntity
    {
        [Required]
        public int ServicePartnerId { get; set; }

        [Required]
        [MaxLength(255)]
        public required string FileName { get; set; }

        [Required]
        public required string FilePath { get; set; }

        [ForeignKey("ServicePartnerId")]
        public ServicePartner? ServicePartner { get; set; }
    }
}