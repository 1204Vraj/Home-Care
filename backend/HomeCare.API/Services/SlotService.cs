using HomeCare.API.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class SlotService(IBookingRepository bookingRepository) : ISlotService
    {
        private readonly IBookingRepository _bookingRepository = bookingRepository;

        public async Task<List<SlotDateResponseDto>> GetAvailableSlotsAsync(int serviceId)
        {
            TimeZoneInfo ist = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata");
            DateTime nowIst = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, ist);

            int totalPartners = await _bookingRepository.GetActivePartnerCountForServiceAsync(
                serviceId
            );

            if (totalPartners == 0)
                return [];

            List<SlotDateResponseDto> result = [];
            int dayOffset = 0;
            // safety cap to avoid infinite loop
            const int MaxLookAheadDays = 60;

            while (
                result.Count < SlotConstants.RequiredAvailableDates && dayOffset < MaxLookAheadDays
            )
            {
                DateTime windowStart = nowIst.Date.AddDays(dayOffset);
                DateTime windowEnd = windowStart.AddDays(SlotConstants.FetchWindowSize - 1);

                List<(DateTime Date, TimeSpan Time, int DurationMinutes)> bookedSlots =
                    await _bookingRepository.GetBookedSlotKeysAsync(
                        serviceId,
                        windowStart,
                        windowEnd
                    );

                for (
                    int i = 0;
                    i < SlotConstants.FetchWindowSize
                        && result.Count < SlotConstants.RequiredAvailableDates;
                    i++
                )
                {
                    DateTime date = windowStart.AddDays(i);
                    bool isToday = date.Date == nowIst.Date;

                    List<TimeSpan> candidateSlots = SlotConstants
                        .AvailableTimeSlots.Where(slot => !isToday || slot > nowIst.TimeOfDay)
                        .ToList();

                    if (candidateSlots.Count == 0)
                    {
                        dayOffset++;
                        continue;
                    }

                    List<(TimeSpan Start, TimeSpan End)> dayOccupied = bookedSlots
                        .Where(s => s.Date == date)
                        .Select(s => (s.Time, s.Time.Add(TimeSpan.FromMinutes(s.DurationMinutes))))
                        .ToList();

                    List<TimeSlotResponseDto> availableTimeSlots = [];

                    foreach (TimeSpan candidateSlot in candidateSlots)
                    {
                        int blockedCount = dayOccupied.Count(occupied =>
                            candidateSlot >= occupied.Start && candidateSlot < occupied.End
                        );

                        if (blockedCount < totalPartners)
                        {
                            availableTimeSlots.Add(
                                new TimeSlotResponseDto
                                {
                                    Time = candidateSlot.ToString(@"hh\:mm\:ss"),
                                    DisplayTime = DateTime
                                        .Today.Add(candidateSlot)
                                        .ToString("hh:mm tt"),
                                }
                            );
                        }
                    }

                    dayOffset++;

                    if (availableTimeSlots.Count == 0)
                        continue;

                    result.Add(
                        new SlotDateResponseDto
                        {
                            Date = date.ToString("yyyy-MM-dd"),
                            DisplayDate = date.ToString("dd MMM"),
                            TimeSlots = availableTimeSlots,
                        }
                    );
                }
            }

            return result;
        }

        public bool IsValidSlot(DateTime slotDate, TimeSpan slotTime)
        {
            if (!SlotConstants.AvailableTimeSlots.Contains(slotTime))
                return false;

            TimeZoneInfo ist = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata");
            DateTime nowIst = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, ist);

            int dayDiff = (slotDate.Date - nowIst.Date).Days;

            // Allow up to MaxLookAheadDays forward instead of fixed UpcomingDaysCount
            if (dayDiff < 0 || dayDiff > 60)
                return false;

            if (dayDiff == 0)
            {
                TimeSpan effectiveNow = nowIst.TimeOfDay.Subtract(
                    TimeSpan.FromMinutes(SlotConstants.SlotSelectionGraceMinutes)
                );

                if (slotTime <= effectiveNow)
                    return false;
            }

            return true;
        }
    }
}
