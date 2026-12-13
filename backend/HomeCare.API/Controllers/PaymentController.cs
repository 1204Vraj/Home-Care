using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentController(
        IPaymentService _paymentService,
        ILogger<PaymentController> _logger
    ) : BaseController
    {
        [HttpPost("initiate")]
        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        public async Task<IActionResult> InitiateCardPayment(
            [FromBody] InitiatePaymentRequestDto dto,
            CancellationToken ct = default
        )
        {
            int customerId = GetCustomerId();
            CardPaymentIntentResponseDto result = await _paymentService.InitiateCardPaymentAsync(
                dto.BookingId,
                customerId,
                ct
            );
            return CreatedResponse(result, PaymentConstants.PaymentIntentCreated);
        }

        [HttpPost("confirm-card")]
        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        public async Task<IActionResult> ConfirmCardPayment(
            [FromBody] ConfirmCardPaymentRequestDto dto,
            CancellationToken ct = default
        )
        {
            int customerId = GetCustomerId();
            PaymentConfirmResponseDto result = await _paymentService.ConfirmCardPaymentAsync(
                dto.PaymentIntentId,
                dto.BookingId,
                customerId,
                ct
            );
            return SuccessResponse(result, PaymentConstants.PaymentConfirmed);
        }

        [HttpPost("switch-to-cash")]
        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        public async Task<IActionResult> SwitchToCash(
            [FromBody] SwitchToCashRequestDto dto,
            CancellationToken ct = default
        )
        {
            int customerId = GetCustomerId();
            PaymentConfirmResponseDto result = await _paymentService.SwitchToCashAsync(
                dto.BookingId,
                customerId,
                ct
            );
            return SuccessResponse(result, PaymentConstants.SwitchedToCash);
        }

        [HttpPost("webhook")]
        [AllowAnonymous]
        public async Task<IActionResult> StripeWebhook(CancellationToken ct = default)
        {
            string json;
            using (StreamReader reader = new(HttpContext.Request.Body))
            {
                json = await reader.ReadToEndAsync(ct);
            }

            string stripeSignature = Request
                .Headers[PaymentConstants.StripeSignatureHeader]
                .ToString();

            if (string.IsNullOrEmpty(stripeSignature))
            {
                _logger.LogWarning(PaymentConstants.LogMissingSignature);
                return BadRequest(PaymentConstants.MissingStripeSignature);
            }

            await _paymentService.HandleStripeWebhookAsync(json, stripeSignature, ct);
            return Ok();
        }
    }
}
