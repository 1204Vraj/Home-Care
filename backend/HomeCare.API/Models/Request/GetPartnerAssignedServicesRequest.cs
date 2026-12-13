using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.Request
{
    public class GetPartnerAssignedServicesRequest : PageRequest
    {
        /// <summary>
        /// Filter by exact booking date. Format: yyyy-MM-dd
        /// </summary>
        public DateTime? Date { get; set; }

        /// <summary>
        /// Filter by exact slot time. Format: HH:mm
        /// </summary>
        public string? Time { get; set; }

        /// <summary>
        /// Filter by booking status: 0 = Pending, 1 = Confirmed, 2 = Completed, 3 = Cancelled
        /// </summary>
        public BookingStatus? BookingStatus { get; set; }
    }
}
