using HomeCare.API.Models.Enums;

namespace HomeCare.API.Services.Interfaces
{
    public interface IBookingNotificationService
    {
        Task NotifyNewBookingAsync(
            int bookingId,
            int customerId,
            PaymentMethods paymentMethod,
            decimal totalAmount,
            DateTime slotDate,
            TimeSpan slotTime,
            string serviceType
        );
    }
}
