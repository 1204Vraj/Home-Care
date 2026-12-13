using HomeCare.API.Models.DTOs.RequestDTO;

namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class PaymentDetailsQueryResult
    {
        public PaymentDetailsPageDto Payment { get; set; } = new();
        public int CustomerId { get; set; }
    }
}