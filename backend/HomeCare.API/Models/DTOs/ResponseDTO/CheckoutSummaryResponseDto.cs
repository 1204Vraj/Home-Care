// HomeCare.API/Models/DTOs/ResponseDTO/CheckoutSummaryResponseDto.cs
namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class CheckoutSummaryResponseDto
    {
        public int ServiceId { get; set; }
        public string ServiceName { get; set; } = string.Empty;
        public decimal ServicePrice { get; set; }
        public decimal TaxPercent { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }
        public string? AppliedCouponCode { get; set; }
        public decimal? DiscountPercent { get; set; }
    }
}
