// HomeCare.API/Models/DTOs/ResponseDTO/SlotDateResponseDto.cs
namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class SlotDateResponseDto
    {
        public string Date { get; set; } = string.Empty;
        public string DisplayDate { get; set; } = string.Empty;
        public List<TimeSlotResponseDto> TimeSlots { get; set; } = [];
    }
}
