using HomeCare.API.Models.Enums;        

namespace HomeCare.API.Models.DTOs;

public class MyBookingsResponseDto
{
    public int Id { get; set; }
    public DateOnly SlotDate { get; set; }
    public TimeOnly SlotTime { get; set; }

    public int ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public int ServiceDuration { get; set; }
    public decimal ServicePrice { get; set; }

    public BookingStatus BookingStatus { get; set; }
    public string BookingStatusLabel { get; set; } = string.Empty;

    public string Address { get; set; } = string.Empty;

    public decimal TotalAmount { get; set; }

    public int? AssignedPartnerId { get; set; }
    public string? ServicePartnerName { get; set; }
    public string? ServicePartnerRole { get; set; }
    public string? ServicePartnerProfileImage { get; set; }
    public string? ServicePartnerMobileNumber { get; set; }
}