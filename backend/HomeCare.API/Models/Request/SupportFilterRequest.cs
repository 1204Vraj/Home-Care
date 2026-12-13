namespace HomeCare.API.Models.Request
{
    public class SupportFilterRequest : PageRequest
    {
        public string? UserName { get; set; }
        public DateTime? SubmissionDate { get; set; }
    }
}