using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class UpdateOfferRequestDto
    {
        [Required]
        [MaxLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string CodeDescription { get; set; } = string.Empty;

        [Required]
        [Range(0.01, 100)]
        public decimal DiscountPercent { get; set; }

        public bool IsActive { get; set; }
    }
}