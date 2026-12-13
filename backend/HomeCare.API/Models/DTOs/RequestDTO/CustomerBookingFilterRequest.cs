namespace HomeCare.API.Models.Request
{
    public class CustomerBookingFilterRequest : PageRequest
    {
        /// <summary>ServiceType name filter (e.g. "Cleaning")</summary>
        public string? ServiceType { get; set; }

        public DateTime? Date { get; set; }

        public TimeSpan? Time { get; set; }

        public int? MinBookings { get; set; }

        public int? MaxBookings { get; set; }

        public decimal? MinAmount { get; set; }
        public decimal? MaxAmount { get; set; }

        public int? PaymentMethod { get; set; }

        public int? BookingStatus { get; set; }
    }
}
