// HomeCare.API/Models/DTOs/ResponseDTO/ApplyCouponResponseDto.cs
namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class ApplyCouponResponseDto
    {
        public string CouponCode { get; set; } = string.Empty;
        public decimal DiscountPercent { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal TotalAmount { get; set; }
    }
}