using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IAdminBookingRepository
    {
        Task<PagedResult<CustomerBookingSummaryDto>> GetCustomerBookingSummariesAsync(
            CustomerBookingFilterRequest request,
            CancellationToken cancellationToken = default
        );

        Task<PagedResult<CustomerBookingDetailDto>> GetBookingDetailsByCustomerAndPaymentAsync(
            int customerId,
            string paymentMethod,
            int? bookingStatus,
            string? serviceType,
            DateTime? date,
            TimeSpan? time,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        );

        Task<bool> DeleteCustomerAsync(
            int customerId,
            CancellationToken cancellationToken = default
        );

        Task<List<AvailablePartnerDto>> GetAvailablePartnersForBookingAsync(
            int bookingId,
            CancellationToken ct = default
        );
    }
}
