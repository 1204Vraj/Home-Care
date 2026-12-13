using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class Category : ActivatableEntity
    {
        [Required]
        [MaxLength(100)] // adjust as per DB length
        public string Name { get; set; } = string.Empty;

        // FK
        public int ServiceTypeId { get; set; }
        public ServiceType ServiceType { get; set; } = null!;

        // Navigation
        public ICollection<SubCategory> SubCategories { get; set; } = new List<SubCategory>();
    }
}