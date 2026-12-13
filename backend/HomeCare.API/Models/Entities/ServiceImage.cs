using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class ServiceImage : BaseEntity
    {
        public string ImageUrl { get; set; } = string.Empty;

        public int ServiceId { get; set; }

        public Service Service { get; set; } = null!;

        public int SortOrder { get; set; } = 0;
    }
}