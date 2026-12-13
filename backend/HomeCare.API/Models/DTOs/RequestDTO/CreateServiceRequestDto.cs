using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class CreateServiceRequestDto
    {
        [Required]
        [MaxLength(200)]
        public string ServiceName { get; set; } = string.Empty;

        [Required]
        public int SubCategoryId { get; set; }

        [Required]
        public int DurationMinutes { get; set; }

        [Required]
        public decimal Price { get; set; }

        [Required]
        public decimal Commission { get; set; }

        public bool IsActive { get; set; }

        public List<string> ServiceIncludes { get; set; } = new();

        public List<string> ServiceExcludes { get; set; } = new();
    }
}