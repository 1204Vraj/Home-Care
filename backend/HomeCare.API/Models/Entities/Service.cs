using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class Service : ActivatableEntity
    {
        public string ServiceName { get; set; } = string.Empty;

        [ForeignKey("ServiceSubCategoryId")]
        public SubCategory SubCategory { get; set; } = null!;

        public int DurationMinutes { get; set; }
        public decimal Price { get; set; }

        public decimal Commission { get; set; }

        public List<string> ServiceIncludes { get; set; } = new();
        public List<string> ServiceExcludes { get; set; } = new();

        public int ServiceSubCategoryId { get; set; }

        public virtual ICollection<ServiceImage> ServiceImages { get; set; } =
            new List<ServiceImage>();
    }
}
