using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Request;

namespace HomeCare.API.DTOs.ServiceType
{
    public class ServiceTypeResponseDto
    {
        public int Id { get; set; }

        /// <summary>Zero-padded ID string, e.g. "001" (General Guideline #13)</summary>
        public string DisplayId => Id.ToString("D3");

        public string Name { get; set; } = string.Empty;
        /// Full accessible URL. Null means no image — frontend should show default.
        public string? ImageUrl { get; set; }

        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
    
}
