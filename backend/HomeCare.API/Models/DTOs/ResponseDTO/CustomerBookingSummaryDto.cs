namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class CustomerBookingSummaryDto
    {
        public int CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string MobileNumber { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public int TotalBookedServices { get; set; }
        public decimal TotalBookingAmount { get; set; }

        public string PaymentMethod { get; set; } = string.Empty;
    }
}
