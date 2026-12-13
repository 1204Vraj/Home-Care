namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class ServiceResponseDto
    {
        public int Id { get; set; }

        public string ServiceName { get; set; } = string.Empty;

        public int ServiceSubCategoryId { get; set; }

        public string SubCategoryName { get; set; } = string.Empty;

        public string CategoryName { get; set; } = string.Empty;
        public string ServiceTypeName { get; set; } = string.Empty;

        public int DurationMinutes { get; set; }

        public decimal Price { get; set; }

        public decimal Commission { get; set; }

        public bool IsActive { get; set; }

        public List<string> ServiceIncludes { get; set; } = new();

        public List<string> ServiceExcludes { get; set; } = new();

        public List<ServiceImageDto> ServiceImages { get; set; } = new();

        public int CategoryId { get; set; }
    }

    public class ServiceImageDto
    {
        public int Id { get; set; }

        public string ImageUrl { get; set; } = string.Empty;
    }
}
