using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class AdminBookingService : IAdminBookingService
    {
        private readonly IAdminBookingRepository _repo;

        public AdminBookingService(IAdminBookingRepository repo)
        {
            _repo = repo;
        }

        public async Task<PagedResult<CustomerBookingSummaryDto>> GetCustomerBookingSummariesAsync(
            CustomerBookingFilterRequest request,
            CancellationToken ct = default
        )
        {
            return await _repo.GetCustomerBookingSummariesAsync(request, ct);
        }

        public async Task<PagedResult<CustomerBookingDetailDto>> GetBookingDetailsAsync(
            int customerId,
            string paymentMethod,
            int? bookingStatus,
            string? serviceType,
            DateTime? date,
            TimeSpan? time,
            int pageNumber,
            int pageSize,
            CancellationToken ct = default
        )
        {
            return await _repo.GetBookingDetailsByCustomerAndPaymentAsync(
                customerId,
                paymentMethod,
                bookingStatus,
                serviceType,
                date,
                time,
                pageNumber,
                pageSize,
                ct
            );
        }

        public async Task DeleteCustomerAsync(int customerId, CancellationToken ct = default)
        {
            bool deleted = await _repo.DeleteCustomerAsync(customerId, ct);
            if (!deleted)
                throw new NotFoundException(ApiMessages.CustomerNotFound);
        }

        public async Task<List<AvailablePartnerDto>> GetAvailablePartnersForBookingAsync(
            int bookingId,
            CancellationToken ct = default
        )
        {
            return await _repo.GetAvailablePartnersForBookingAsync(bookingId, ct);
        }
    }
}
