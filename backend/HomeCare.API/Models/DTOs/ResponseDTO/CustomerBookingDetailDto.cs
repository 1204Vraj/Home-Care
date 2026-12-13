namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class CustomerBookingDetailDto
    {
        public int BookingId { get; set; }
        public string ServiceName { get; set; } = string.Empty;
        public string ServiceType { get; set; } = string.Empty;
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }
        public string AssignedExpert { get; set; } = string.Empty;
        public int? ServicePartnerId { get; set; }
        public string BookingStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }

        public string? ExpertPhotoUrl { get; set; }

        public bool CanTakeAction { get; set; }

        public string ContactNumber { get; set; } = string.Empty;
    }
}
