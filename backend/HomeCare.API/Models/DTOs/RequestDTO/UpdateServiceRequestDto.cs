using System.ComponentModel.DataAnnotations;
using HomeCare.API.Constants;
using HomeCare.API.Helpers.Attributes;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class UpdateServiceRequestDto
    {
        [Required]
        [MaxLength(200)]
        public string ServiceName { get; set; } = string.Empty;

        [Required]
        public int SubCategoryId { get; set; }

        [Required]
        [Range(1, 1000)]
        public int DurationMinutes { get; set; }

        [Required]
        public decimal Price { get; set; }

        [Required]
        [Range(0, 100)]
        public decimal Commission { get; set; }

        public bool IsActive { get; set; }

        [MaxLength(
            ServiceConstants.Includes.MaxCount,
            ErrorMessage = "Cannot add more than {1} includes."
        )]
        [MaxItemLength(ServiceConstants.Includes.MaxItemLength)]
        public List<string> ServiceIncludes { get; set; } = new();

        [MaxLength(
            ServiceConstants.Excludes.MaxCount,
            ErrorMessage = "Cannot add more than {1} excludes."
        )]
        [MaxItemLength(ServiceConstants.Excludes.MaxItemLength)]
        public List<string> ServiceExcludes { get; set; } = new();

        public List<int> RemovedImageIds { get; set; } = new();
    }
}
