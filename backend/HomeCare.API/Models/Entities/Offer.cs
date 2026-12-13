using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class Offer : ActivatableEntity
    {
        [Required]
        [MaxLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string CodeDescription { get; set; } = string.Empty;

        [Required]
        [Range(0.01, 99.99)]
        [Column(TypeName = "decimal(5,2)")]
        public decimal DiscountPercent { get; set; }

        public int AppliedCount { get; set; } = 0;
    }
}