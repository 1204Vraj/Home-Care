namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class AvailableExpertResponseDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? ProfileImageUrl { get; set; }
        public string? ServiceType { get; set; }
        public bool IsVerified { get; set; }
        public string? PhoneNumber { get; set; }
    }
}