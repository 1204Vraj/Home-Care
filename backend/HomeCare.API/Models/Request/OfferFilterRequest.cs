namespace HomeCare.API.Models.Request
{
    public class OfferFilterRequest : PageRequest
    {
        // Exact Discount %
        public decimal? DiscountPercent { get; set; }

        // Coupon Applied Range
        public int? MinAppliedCount { get; set; }
        public int? MaxAppliedCount { get; set; }

        // Availability
        public bool? IsActive { get; set; }
    }
}