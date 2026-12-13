using HomeCare.API.Models.Request;   

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class AdminBookingFilterRequestDto : PageRequest
    {
        public string?   Status        { get; set; }   
        public string?   ServiceType   { get; set; }
        public string?   PaymentMethod { get; set; }
        public DateTime? Date          { get; set; }   
        public TimeSpan? Time          { get; set; }
        public decimal?  FromAmount    { get; set; }
        public decimal?  ToAmount      { get; set; }
    }
}