namespace HomeCare.API.Models.DTOs
{

    public class RegisterServicePartnerResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public Guid? ExternalId { get; set; }
    }
}