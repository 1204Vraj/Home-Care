using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminBookingService
    {
        Task<PagedResult<CustomerBookingSummaryDto>> GetCustomerBookingSummariesAsync(
            CustomerBookingFilterRequest request,
            CancellationToken ct = default
        );

        Task<PagedResult<CustomerBookingDetailDto>> GetBookingDetailsAsync(
            int customerId,
            string paymentMethod,
            int? bookingStatus,
            string? serviceType,
            DateTime? date,
            TimeSpan? time,
            int pageNumber,
            int pageSize,
            CancellationToken ct = default
        );

        Task DeleteCustomerAsync(int customerId, CancellationToken ct = default);

        Task<List<AvailablePartnerDto>> GetAvailablePartnersForBookingAsync(
            int bookingId,
            CancellationToken ct = default
        );
    }
}
