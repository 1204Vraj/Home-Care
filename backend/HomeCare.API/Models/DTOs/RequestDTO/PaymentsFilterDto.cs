using HomeCare.API.Models.Request;

namespace HomeCare.API.Models.DTOs
{
    public class PaymentsFilterDto : PageRequest
    {
        public decimal? AmountMin { get; set; }
        public decimal? AmountMax { get; set; }
        public int? PaymentMethod { get; set; }  // 0 = Cash, 1 = Card
    }
}