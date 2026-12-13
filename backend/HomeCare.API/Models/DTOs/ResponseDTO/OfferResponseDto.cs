namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class OfferResponseDto
    {
        public int Id { get; set; }

        public string Code { get; set; } = string.Empty;

        public string CodeDescription { get; set; } = string.Empty;

        public decimal DiscountPercent { get; set; }

        public string DiscountDisplay => $"{DiscountPercent:0.##}% Off";

        public int AppliedCount { get; set; }

        public string AppliedDisplay =>
            AppliedCount >= 1000 ? $"{AppliedCount / 1000}k Times" : $"{AppliedCount} Times";

        public bool IsActive { get; set; }

        public bool IsAlreadyUsed { get; set; }
        public string? UnavailableReason { get; set; }
    }
}
