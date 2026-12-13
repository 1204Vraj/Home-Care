namespace HomeCare.API.Models.DTOs.SignalR
{
    public class NewBookingSignalRDto
    {
        public int CustomerId { get; set; }

        public string PaymentMethod { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }

        public int BookingId { get; set; }

        public string ServiceType { get; set; } = string.Empty;
    }
}
