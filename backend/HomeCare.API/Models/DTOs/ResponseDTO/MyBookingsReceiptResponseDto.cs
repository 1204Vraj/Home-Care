namespace HomeCare.API.Models.DTOs;          
public class MyBookingsReceiptResponseDto
{
    public int BookingId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public int ServiceDuration { get; set; }
    public DateOnly SlotDate { get; set; }
    public TimeOnly SlotTime { get; set; }
    public string Address { get; set; } = string.Empty;
    public string? AppliedCouponCode { get; set; }
    public decimal ServicePrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string BookingStatus { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = "Pending";   
    public string PaymentMethod { get; set; } = "Cash";
    public string? ServicePartnerName { get; set; }
    public string? ServicePartnerRole { get; set; }
    public string? ServicePartnerProfileImage { get; set; }
    public string? ServicePartnerMobileNumber { get; set; }

    public DateTimeOffset CreatedAt { get; set; }
}