using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IBookingRepository : IGenericRepository<Booking>
    {
        Task<List<PopularServiceResponseDto>> GetPopularServicesAsync(
            int topN,
            string baseUrl,
            CancellationToken cancellationToken = default
        );

        Task<Booking?> GetByIdWithDetailsAsync(int bookingId);

        Task<bool> HasAvailablePartnerAsync(int serviceId, DateTime slotDate, TimeSpan slotTime);

        Task<int?> GetAvailablePartnerIdAsync(int serviceId, DateTime slotDate, TimeSpan slotTime);

        Task<bool> HasCustomerUsedOfferAsync(int? customerId, int offerId);
        Task RecordOfferUsageAsync(int customerId, int offerId, int bookingId);

        Task<List<(DateTime Date, TimeSpan Time, int DurationMinutes)>> GetBookedSlotKeysAsync(
            int serviceId,
            DateTime fromDate,
            DateTime toDate
        );

        Task<int> GetActivePartnerCountForServiceAsync(int serviceId);

        Task<int> GetActiveReservationCountAsync(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        );

        Task<SlotReservation?> GetActiveReservationAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        );

        Task<SlotReservation> ReserveSlotAsync(
            int serviceId,
            int customerId,
            int ReserveSlotAsync,
            DateTime slotDate,
            TimeSpan slotTime
        );

        Task<bool> ReleaseReservationAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        );

        Task DeleteReservationIfExistsAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        );

        Task<int> DeleteExpiredReservationsAsync();

        Task<int> GetBookedCountForSlotAsync(int serviceId, DateTime slotDate, TimeSpan slotTime);

        Task<PagedResult<OfferResponseDto>> GetActiveOffersPagedAsync(
            int? customerId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        );

        Task<List<int>> GetCustomerIdsByMinBookingsAsync(int minBookings);
        Task<List<int>> GetCustomerIdsByMaxBookingsAsync(int maxBookings);

        Task<Dictionary<int, (int Total, int Pending)>> GetBookingCountsByCustomerIdsAsync(
            List<int> customerIds,
            CancellationToken cancellationToken = default
        );
        Task<Dictionary<int, int>> GetCompletedJobCountsByPartnerIdsAsync(List<int> partnerIds);
        Task<Dictionary<int, (int Total, int Pending)>> GetBookingCountsByCustomerIdsAsync(
            List<int> customerIds
        );

        Task<int> GetBookingCountByServiceTypeAsync(
            int serviceTypeId,
            CancellationToken cancellationToken = default
        );

        Task<PagedResult<AdminBookingGridItemResponseDto>> GetCustomerBookingsPagedAsync(
            int customerId,
            AdminBookingFilterRequestDto filter
        );

        Task<List<string>> GetDistinctServiceTypesByCustomerAsync(int customerId);

        Task<Payment?> GetPaymentByBookingIdAsync(int bookingId);
    }
}
