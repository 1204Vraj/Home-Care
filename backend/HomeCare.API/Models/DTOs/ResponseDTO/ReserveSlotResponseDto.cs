// HomeCare.API/Models/DTOs/ResponseDTO/ReserveSlotResponseDto.cs
namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class ReserveSlotResponseDto
    {
        public int ReservationId { get; set; }
        public DateTime ExpiresAt { get; set; }

        public string ExpiresAtIso => ExpiresAt.ToString("o");
    }
}
