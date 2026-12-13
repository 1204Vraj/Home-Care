namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class FilterServicesRequestDto
    {
        public int? ServiceTypeId { get; set; }

        public int? CategoryId { get; set; }

        public int? SubCategoryId { get; set; }

        public decimal? MinPrice { get; set; }

        public decimal? MaxPrice { get; set; }
    }
}