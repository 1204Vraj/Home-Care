namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class ServicePartnerListDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Mobile { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PermanentAddress { get; set; }
        public string? ServiceType { get; set; }
        public int JobsCompleted { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}