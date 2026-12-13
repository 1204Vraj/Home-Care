namespace HomeCare.API.Models.Request
{
    public class GetServicePartnersRequest : PageRequest
    {
        public string? Search { get; set; }
        public int? ServiceTypeId { get; set; }
        public int? MinJobsCompleted { get; set; }
        public int? MaxJobsCompleted { get; set; }
        public string? Status { get; set; }
    }
}