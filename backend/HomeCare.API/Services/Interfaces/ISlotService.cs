using HomeCare.API.Models.DTOs.ResponseDTO;

namespace HomeCare.API.Services.Interfaces
{
    public interface ISlotService
    {

        Task<List<SlotDateResponseDto>> GetAvailableSlotsAsync(int serviceId);
        bool IsValidSlot(DateTime slotDate, TimeSpan slotTime);
    }
}
