using HomeCare.API.Common.Constants;
using HomeCare.API.Hubs;
using HomeCare.API.Models.DTOs.SignalR;
using HomeCare.API.Models.Enums;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;

public class BookingNotificationService(IHubContext<BookingHub> hubContext)
    : IBookingNotificationService
{
    private readonly IHubContext<BookingHub> _hubContext = hubContext;

    public Task NotifyNewBookingAsync(
        int bookingId,
        int customerId,
        PaymentMethods paymentMethod,
        decimal totalAmount,
        DateTime slotDate,
        TimeSpan slotTime,
        string serviceType
    )
    {
        NewBookingSignalRDto notification = new()
        {
            BookingId = bookingId,
            CustomerId = customerId,
            PaymentMethod = paymentMethod.ToString(),
            TotalAmount = totalAmount,
            SlotDate = slotDate,
            SlotTime = slotTime,
            ServiceType = serviceType,
        };

        return _hubContext
            .Clients.Group(SignalRConstants.AdminBookingsGroup)
            .SendAsync(SignalRConstants.NewBookingEvent, notification);
    }
}
