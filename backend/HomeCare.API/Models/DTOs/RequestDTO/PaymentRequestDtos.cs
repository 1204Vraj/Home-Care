using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class InitiatePaymentRequestDto
    {
        [Required]
        public int BookingId { get; set; }
    }

    public class ConfirmCardPaymentRequestDto
    {
        [Required]
        public int BookingId { get; set; }

        /// <summary>The Stripe PaymentIntent ID (pi_xxx).</summary>
        [Required]
        public string PaymentIntentId { get; set; } = string.Empty;
    }

    public class SwitchToCashRequestDto
    {
        [Required]
        public int BookingId { get; set; }
    }
}
