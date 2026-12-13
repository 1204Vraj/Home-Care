namespace HomeCare.API.Models.Request
{
    public class GetCustomersRequest : PageRequest
    {
        public string? Search { get; set; }

        public int? MinBookings { get; set; }

        public int? MaxBookings { get; set; }

        public string? Status { get; set; }
    }
}