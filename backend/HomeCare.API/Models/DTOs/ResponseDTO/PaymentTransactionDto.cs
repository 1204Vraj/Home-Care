namespace HomeCare.API.Models.DTOs
{
    public class PaymentTransactionDto
    {
        public int PaymentId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string TransactionId { get; set; } = string.Empty;
        public string MobileNumber { get; set; } = string.Empty;
        public string ServiceName { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
       
    }
}