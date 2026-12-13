namespace HomeCare.API.Models.Response
{
    public class ServicePartnerListResponse
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Mobile { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Job { get; set; } = string.Empty;
        public int? JobsCompleted { get; set; }
        public string Status { get; set; } = "Pending";
    }
}