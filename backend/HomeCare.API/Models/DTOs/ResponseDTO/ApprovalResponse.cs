namespace HomeCare.API.Models.Response
{
    public class ApprovalResponse
    {
        public bool Success { get; set; }
        public int StatusCode { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}