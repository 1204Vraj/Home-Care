using HomeCare.API.Helpers.Constants;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class PaymentDetailsPageDto
    {
        public int PaymentId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string TransactionId { get; set; } = string.Empty;
        public string MobileNumber { get; set; } = string.Empty;
        public string ServiceName { get; set; } = string.Empty;
        public int ServiceId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentType { get; set; } = PaymentConstants.DefaultPaymentType;
        public DateTime? PaidAt { get; set; }
        public List<OtherPaymentDto> OtherPayments { get; set; } = new();
    }

    public class OtherPaymentDto
    {
        public int PaymentId { get; set; }
        public string TransactionId { get; set; } = string.Empty;
        public string ServiceName { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
    }
}