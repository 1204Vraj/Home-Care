// HomeCare.API/Models/DTOs/ResponseDTO/AvailablePartnerDto.cs
namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class AvailablePartnerDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string? ProfileImageUrl { get; set; }

        public string? ServiceType { get; set; } 
    }
}