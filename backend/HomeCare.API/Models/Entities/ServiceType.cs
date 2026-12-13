using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class ServiceType : ActivatableEntity
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        /// Relative path stored in DB, e.g. "uploads/servicetypes/abc.jpg"
        /// Null = no image uploaded; fallback to default on frontend.
        [MaxLength(500)]
        public string? ImagePath { get; set; }
        public ICollection<Category> Categories { get; set; } = new List<Category>();
    }
}