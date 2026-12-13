namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class CardPaymentIntentResponseDto
    {
        public int BookingId { get; set; }
        public int PaymentId { get; set; }
        public string PaymentIntentId { get; set; } = string.Empty;
        public string ClientSecret { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "usd";
    }

    public class PaymentConfirmResponseDto
    {
        public int BookingId { get; set; }
        public int PaymentId { get; set; }
        public string PaymentStatus { get; set; } = string.Empty;
        public string BookingStatus { get; set; } = string.Empty;
        public DateTime? PaidAt { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
