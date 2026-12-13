namespace HomeCare.API.Models.Request
{
    public class ServiceFilterRequest : PageRequest
    {
        public int? ServiceTypeId { get; set; }

        public int? SubCategoryId { get; set; }

        public decimal? MinPrice { get; set; }

        public decimal? MaxPrice { get; set; }

        public bool? IsActive { get; set; }

        public decimal? Commission { get; set; }
    }
}