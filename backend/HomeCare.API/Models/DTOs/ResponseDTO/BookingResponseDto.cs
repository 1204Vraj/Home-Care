// HomeCare.API/Models/DTOs/ResponseDTO/BookingResponseDto.cs
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class BookingResponseDto
    {
        public int Id { get; set; }
        public int ServiceId { get; set; }
        public string ServiceName { get; set; } = string.Empty;

        // Slot
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }
        public string DisplaySlot { get; set; } = string.Empty;

        // Address
        public string AddressLine { get; set; } = string.Empty;
        public string HouseNumber { get; set; } = string.Empty;
        public string? Landmark { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }

        // Pricing
        public decimal ServicePrice { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }
        public string? AppliedCouponCode { get; set; }
        public decimal? DiscountPercent { get; set; }

        public decimal PaidAmount { get; set; }

        // Status
        public string BookingStatus { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
        public DateTime? PaidAt { get; set; }

         //  Assigned Service Partner 
        public string? AssignedPartnerName { get; set; }
        public string? AssignedPartnerRole { get; set; }
        public string? AssignedPartnerProfileImageUrl { get; set; }
        public decimal? AssignedPartnerRating { get; set; }
        public int? AssignedPartnerTotalReviews { get; set; }
        public string? AssignedPartnerPhone { get; set; }
        public string AssignmentStatusLabel { get; set; } = "Assigning Partner…";
        public int DurationMinutes { get; set; }  

    }
}