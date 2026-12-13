namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class AdminBookingGridItemResponseDto
    {
        public int Id { get; set; }
        public int ServiceId { get; set; }
        public string ServiceName { get; set; } = string.Empty;
        public string ServiceType { get; set; } = string.Empty;

        public AssignedExpertDto? AssignedExpert { get; set; }

        public string Address { get; set; } = string.Empty;
        public string DateTime { get; set; } = string.Empty;

        public DateTime Date { get; set; }
        public TimeSpan Time { get; set; }

        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string BookingStatus { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;

        public bool CanTakeAction { get; set; }
        public bool IsExpertAssigned { get; set; }

        public int BookingStatusValue { get; set; }
        public int? PaymentMethodValue { get; set; }
    }

    public class AssignedExpertDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? ProfileImageUrl { get; set; }
        public bool IsVerified { get; set; }
        public string? PhoneNumber { get; set; }
    }
}