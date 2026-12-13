// HomeCare.API/Models/DTOs/RequestDTO/ReleaseSlotRequestDto.cs
namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class ReleaseSlotRequestDto
    {
        public int ServiceId { get; set; }
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }
    }
}
