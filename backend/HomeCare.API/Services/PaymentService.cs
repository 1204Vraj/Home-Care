using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Hubs;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;
using Stripe;

namespace HomeCare.API.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly IPaymentRepository _paymentRepository;
        private readonly IConfiguration _configuration;
        private readonly string _webhookSecret;

        private readonly IHubContext<BookingHub> _hubContext;

        private readonly IBookingNotificationService _bookingNotificationService;

        public PaymentService(
            IPaymentRepository paymentRepository,
            IConfiguration configuration,
            IHubContext<BookingHub> hubContext,
            IBookingNotificationService bookingNotificationService
        )
        {
            _paymentRepository = paymentRepository;
            _configuration = configuration;
            _hubContext = hubContext;
            _bookingNotificationService = bookingNotificationService;

            StripeConfiguration.ApiKey =
                _configuration[PaymentConstants.StripeSecretKeyConfig]
                ?? throw new InvalidOperationException(PaymentConstants.StripeKeyNotConfigured);

            _webhookSecret =
                _configuration[PaymentConstants.StripeWebhookSecretConfig] ?? string.Empty;
        }

        public async Task<CardPaymentIntentResponseDto> InitiateCardPaymentAsync(
            int bookingId,
            int customerId,
            CancellationToken ct = default
        )
        {
            Payment payment = await GetValidatedPaymentAsync(bookingId, customerId, ct);

            if (payment.PaymentStatus == PaymentStatus.Paid)
                throw new BadRequestException(PaymentConstants.AlreadyPaid);

            if (payment.PaymentMethod != PaymentMethods.Card)
                throw new BadRequestException(PaymentConstants.CashBookingNoCard);

            string idempotencyKey =
                $"{PaymentConstants.IdempotencyKeyPrefix}{bookingId}-{Guid.NewGuid()}";
            long amountInCents = (long)(payment.Amount * 100);

            PaymentIntentCreateOptions options = new()
            {
                Amount = amountInCents,
                Currency = PaymentConstants.CurrencyUsd,
                PaymentMethodTypes = [PaymentConstants.PaymentMethodCard],
                Metadata = new Dictionary<string, string>
                {
                    { PaymentConstants.MetaBookingId, bookingId.ToString() },
                    { PaymentConstants.MetaCustomerId, customerId.ToString() },
                },
            };

            RequestOptions requestOptions = new() { IdempotencyKey = idempotencyKey };
            PaymentIntentService piService = new();
            PaymentIntent intent = await piService.CreateAsync(options, requestOptions, ct);

            payment.GatewayRef = intent.Id;
            payment.IdempotencyKey = idempotencyKey;
            await _paymentRepository.UpdateAsync(payment, ct);
            await _paymentRepository.SaveChangesAsync(ct);

            return new CardPaymentIntentResponseDto
            {
                BookingId = bookingId,
                PaymentId = payment.Id,
                PaymentIntentId = intent.Id,
                ClientSecret = intent.ClientSecret,
                Amount = payment.Amount,
                Currency = PaymentConstants.CurrencyUsd,
            };
        }

        public async Task<PaymentConfirmResponseDto> ConfirmCardPaymentAsync(
            string paymentIntentId,
            int bookingId,
            int customerId,
            CancellationToken ct = default
        )
        {
            Payment payment = await GetValidatedPaymentAsync(bookingId, customerId, ct);

            if (payment.PaymentStatus == PaymentStatus.Paid)
                return BuildConfirmResponse(payment, PaymentConstants.AlreadyConfirmed);

            PaymentIntentService piService = new();
            PaymentIntent intent = await piService.GetAsync(paymentIntentId, cancellationToken: ct);

            if (intent.Status != PaymentConstants.StripeStatusSucceeded)
                throw new BadRequestException(
                    $"Payment not successful. Stripe status: {intent.Status}"
                );

            payment.PaymentStatus = PaymentStatus.Paid;
            payment.PaidAt = DateTime.UtcNow;
            payment.Booking.BookingStatus = BookingStatus.Confirmed;

            await _paymentRepository.UpdateAsync(payment, ct);
            await _paymentRepository.SaveChangesAsync(ct);

            FireBookingNotification(payment, PaymentMethods.Card);
            return BuildConfirmResponse(payment, PaymentConstants.PaymentSuccessful);
        }

        public async Task<PaymentConfirmResponseDto> SwitchToCashAsync(
            int bookingId,
            int customerId,
            CancellationToken ct = default
        )
        {
            Payment payment = await GetValidatedPaymentAsync(bookingId, customerId, ct);

            if (payment.PaymentStatus == PaymentStatus.Paid)
                throw new BadRequestException(PaymentConstants.AlreadyPaidNoSwitch);

            payment.PaymentMethod = PaymentMethods.Cash;
            payment.PaymentStatus = PaymentStatus.Pending;
            payment.GatewayRef = null;
            payment.IdempotencyKey = null;
            payment.PaidAt = null;

            payment.Booking.BookingStatus = BookingStatus.Confirmed;

            await _paymentRepository.UpdateAsync(payment, ct);
            await _paymentRepository.SaveChangesAsync(ct);

            FireBookingNotification(payment, PaymentMethods.Cash);

            return BuildConfirmResponse(payment, PaymentConstants.SwitchedToCashDetail);
        }

        public async Task CancelPaymentIntentIfExistsAsync(
            string? gatewayRef,
            CancellationToken ct = default
        )
        {
            if (string.IsNullOrEmpty(gatewayRef))
                return;

            try
            {
                PaymentIntentService piService = new();
                PaymentIntent intent = await piService.GetAsync(gatewayRef, cancellationToken: ct);

                if (
                    intent.Status != PaymentConstants.StripeStatusSucceeded
                    && intent.Status != PaymentConstants.StripeStatusCancelled
                )
                {
                    await piService.CancelAsync(
                        gatewayRef,
                        new PaymentIntentCancelOptions
                        {
                            CancellationReason = PaymentConstants.StripeCancelReason,
                        },
                        cancellationToken: ct
                    );
                }
            }
            catch (StripeException) { }
        }

        public async Task HandleStripeWebhookAsync(
            string json,
            string stripeSignature,
            CancellationToken ct = default
        )
        {
            Event stripeEvent;
            try
            {
                stripeEvent = EventUtility.ConstructEvent(json, stripeSignature, _webhookSecret);
            }
            catch (StripeException ex)
            {
                throw new BadRequestException(
                    $"Webhook signature verification failed: {ex.Message}"
                );
            }

            if (stripeEvent.Data.Object is PaymentIntent intent)
            {
                if (
                    !intent.Metadata.TryGetValue(
                        PaymentConstants.MetaBookingId,
                        out string? bookingIdStr
                    ) || !int.TryParse(bookingIdStr, out int bookingId)
                )
                    return;

                Payment? payment = await _paymentRepository.GetByBookingIdAsync(bookingId, ct);
                if (payment == null)
                    return;

                switch (stripeEvent.Type)
                {
                    case PaymentConstants.EventPaymentSucceeded:

                        if (payment.PaymentStatus != PaymentStatus.Paid)
                        {
                            payment.PaymentStatus = PaymentStatus.Paid;
                            payment.PaidAt = DateTime.UtcNow;
                            payment.Booking.BookingStatus = BookingStatus.Confirmed;
                        }

                        break;

                    case PaymentConstants.EventPaymentFailed:
                        break;
                }

                await _paymentRepository.SaveChangesAsync(ct);
            }
        }

        private async Task<Payment> GetValidatedPaymentAsync(
            int bookingId,
            int customerId,
            CancellationToken ct
        )
        {
            Payment? payment =
                await _paymentRepository.GetByBookingIdAsync(bookingId, ct)
                ?? throw new NotFoundException(PaymentConstants.PaymentNotFound);

            if (payment.Booking.CustomerId != customerId)
                throw new BadRequestException(PaymentConstants.AccessDenied);

            return payment;
        }

        private static PaymentConfirmResponseDto BuildConfirmResponse(
            Payment payment,
            string message
        ) =>
            new()
            {
                BookingId = payment.BookingId,
                PaymentId = payment.Id,
                PaymentStatus = payment.PaymentStatus.ToString(),
                BookingStatus = payment.Booking.BookingStatus.ToString(),
                PaidAt = payment.PaidAt,
                Message = message,
            };

        private void FireBookingNotification(Payment payment, PaymentMethods method)
        {
            _ = _bookingNotificationService.NotifyNewBookingAsync(
                bookingId: payment.Booking.Id,
                customerId: payment.Booking.CustomerId,
                paymentMethod: method,
                totalAmount: payment.Amount,
                slotDate: payment.Booking.SlotDate,
                slotTime: payment.Booking.SlotTime,
                serviceType: payment.Booking.Service?.SubCategory?.Category?.ServiceType?.Name
                    ?? string.Empty
            );
        }
    }
}
