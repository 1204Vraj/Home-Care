using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.DTOs.Booking;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IBookingService
    {
        // Existing
        Task<List<PopularServiceResponseDto>> GetPopularServicesAsync(
            int topN,
            string baseUrl,
            CancellationToken cancellationToken = default
        );

        Task<BookingResponseDto> CreateAsync(int customerId, CreateBookingRequestDto request);
        Task<CheckoutSummaryResponseDto> GetCheckoutSummaryAsync(
            int serviceId,
            string? couponCode
        );
        Task<ApplyCouponResponseDto> ApplyCouponAsync(
            int customerId,
            ApplyCouponRequestDto request
        );
        Task<BookingResponseDto> GetByIdAsync(int customerId, int bookingId);

        Task<ReserveSlotResponseDto> ReserveSlotAsync(
            int customerId,
            ReserveSlotRequestDto request
        );
        Task ReleaseSlotAsync(int customerId, ReleaseSlotRequestDto request);

        Task<PagedResult<OfferResponseDto>> GetActiveOffersPagedAsync(
            int? customerId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        );

        Task CancelAsync(int customerId, int bookingId);

        Task<BookingCountByServiceTypeDto> GetBookingCountByServiceTypeAsync(int serviceTypeId);


        Task<ApiResponse<PagedResult<MyBookingsResponseDto>>> GetAllBookingsByUserIdAsync(
            int userId, bool isCompleted, PageRequest pageRequest);

        Task<ApiResponse<MyBookingsReceiptResponseDto>> GetReceiptByBookingIdAsync(
            int userId, int bookingId);
    }
}