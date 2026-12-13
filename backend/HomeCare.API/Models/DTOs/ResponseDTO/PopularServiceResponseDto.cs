namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class PopularServiceResponseDto
    {
        public int ServiceId { get; set; }

        public string ServiceName { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public string? ImageUrl { get; set; }

        public int BookingCount { get; set; }
    }
}