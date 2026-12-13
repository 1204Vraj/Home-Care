using HomeCare.API.Models.DTOs.ResponseDTO;

namespace HomeCare.API.Services.Interfaces
{
    public interface IPaymentService
    {
        Task<CardPaymentIntentResponseDto> InitiateCardPaymentAsync(int bookingId, int customerId, CancellationToken ct = default);

        Task<PaymentConfirmResponseDto> ConfirmCardPaymentAsync(string paymentIntentId, int bookingId, int customerId, CancellationToken ct = default);

        Task<PaymentConfirmResponseDto> SwitchToCashAsync(int bookingId, int customerId, CancellationToken ct = default);

        Task CancelPaymentIntentIfExistsAsync(string? gatewayRef, CancellationToken ct = default);

        Task HandleStripeWebhookAsync(string json, string stripeSignature, CancellationToken ct = default);
    }
}
