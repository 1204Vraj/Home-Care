// HomeCare.API/Models/DTOs/RequestDTO/ReserveSlotRequestDto.cs
namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class ReserveSlotRequestDto
    {
        public int ServiceId { get; set; }
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }
    }
}
