// HomeCare.API/Constants/SlotConstants.cs
namespace HomeCare.API.Constants
{
    public static class SlotConstants
    {
        public static readonly TimeSpan[] AvailableTimeSlots =
        [
            new TimeSpan(12, 0, 0),
            new TimeSpan(13, 0, 0),
            new TimeSpan(15, 30, 0),
            new TimeSpan(17, 30, 0),
        ];

        public const int UpcomingDaysCount = 4;
        public const int SlotSelectionGraceMinutes = 15;

        public const int ReservationHoldMinutes = 15;

        public const int RequiredAvailableDates = 5;
        public const int FetchWindowSize = 7;
    }
}
