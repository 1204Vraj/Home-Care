using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class SubCategory : ActivatableEntity
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        // FK
        public int CategoryId { get; set; }
        public Category Category { get; set; } = null!;

        public ICollection<Service> Services { get; set; } = new List<Service>();
    }
}