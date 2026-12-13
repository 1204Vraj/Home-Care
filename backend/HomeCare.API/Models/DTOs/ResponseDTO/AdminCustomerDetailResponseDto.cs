namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class AdminCustomerDetailResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? MobileNumber { get; set; }
        public string? ContactNumber { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int TotalBookings { get; set; }
        public int PendingBookings { get; set; }
    }
}