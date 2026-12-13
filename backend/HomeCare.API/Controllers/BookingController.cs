using System.Security.Claims;
using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.DTOs.Booking;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingController : BaseController
    {
        private readonly IBookingService _bookingService;
        private readonly ISlotService _slotService;
        private readonly IInvoiceService _invoiceService;

        public BookingController(
            IBookingService bookingService,ISlotService slotService,
            IInvoiceService invoiceService)
        {
            _bookingService = bookingService;
            
            _slotService = slotService;
            _invoiceService = invoiceService;
        }

        private bool IsOwnerOrAdmin(int resourceOwnerId)
        {
            // Admins can always access any booking
            if (User.IsInRole(AuthConstants.PolicyTypeAdmin))
                return true;

            // Customers may only access their own bookings
            var claim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(claim, out int currentUserId)
                   && currentUserId == resourceOwnerId;
        }

        [HttpGet("popular-services")]
        public async Task<IActionResult> GetPopularServices(
            [FromQuery] int topN = 8,
            CancellationToken cancellationToken = default
        )
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";
            List<PopularServiceResponseDto> result = await _bookingService.GetPopularServicesAsync(
                topN,
                baseUrl,
                cancellationToken
            );
            return SuccessResponse(result, ApiMessages.RequestSuccessful);
        }
        [HttpGet("service-type/{serviceTypeId:int}/count")]
        [ProducesResponseType(typeof(ApiResponse<BookingCountByServiceTypeDto>), 200)]
        public async Task<IActionResult> GetBookingCountByServiceType(int serviceTypeId)
        {
            BookingCountByServiceTypeDto result =
                await _bookingService.GetBookingCountByServiceTypeAsync(serviceTypeId);

            return Ok(new ApiResponse<BookingCountByServiceTypeDto>(true, 200, "Success", result));
        }

        // GET /api/Booking/getAll/upcoming/{id}
        [Authorize(Policy = AuthConstants.PolicyTypeAdminOrCustomer)]
        [HttpGet("getAll/upcoming/{id:int}")]
        public async Task<IActionResult> GetAllUpcomingBookingsByUserId(
            int id, [FromQuery] PageRequest pageRequest)
        {
            if (!IsOwnerOrAdmin(id))
                return Forbid();

            ApiResponse<Models.Response.PagedResult<Models.DTOs.MyBookingsResponseDto>> result = await _bookingService.GetAllBookingsByUserIdAsync(id, isCompleted: false, pageRequest);
            return SuccessResponse(result.Data, ApiMessages.RequestSuccessful);
        }

        // GET /api/Booking/getAll/completed/{id}
        [Authorize(Policy = AuthConstants.PolicyTypeAdminOrCustomer)]
        [HttpGet("getAll/completed/{id:int}")]
        public async Task<IActionResult> GetAllCompletedBookingsByUserId(
            int id, [FromQuery] PageRequest pageRequest)
        {
            if (!IsOwnerOrAdmin(id))
                return Forbid();

            ApiResponse<Models.Response.PagedResult<Models.DTOs.MyBookingsResponseDto>> result = await _bookingService.GetAllBookingsByUserIdAsync(id, isCompleted: true, pageRequest);
            return SuccessResponse(result.Data, ApiMessages.RequestSuccessful);
        }

        // GET /api/Booking/{bookingId}/receipt/{customerId}  ← JSON receipt (modal)
        [Authorize(Policy = AuthConstants.PolicyTypeAdminOrCustomer)]
        [HttpGet("{bookingId:int}/receipt/{customerId:int}")]
        public async Task<IActionResult> GetReceipt(int bookingId, int customerId)
        {
            if (!IsOwnerOrAdmin(customerId))
                return Forbid();

            ApiResponse<Models.DTOs.MyBookingsReceiptResponseDto> result = await _bookingService.GetReceiptByBookingIdAsync(customerId, bookingId);
            return SuccessResponse(result.Data, ApiMessages.RequestSuccessful);
        }

        // GET /api/Booking/{bookingId}/invoice/{customerId}  ← PDF download
        [Authorize(Policy = AuthConstants.PolicyTypeAdminOrCustomer)]
        [HttpGet("{bookingId:int}/invoice/{customerId:int}")]
        public async Task<IActionResult> DownloadInvoice(int bookingId, int customerId)
        {
            if (!IsOwnerOrAdmin(customerId))
                return Forbid();

            ApiResponse<Models.DTOs.MyBookingsReceiptResponseDto> result = await _bookingService.GetReceiptByBookingIdAsync(customerId, bookingId);

            if (!result.Success || result.Data is null)
                return NotFound("Booking not found.");

            byte[] pdfBytes = _invoiceService.GenerateReceiptPdf(result.Data);

            string fileName = $"HomeCare-Invoice-{bookingId}.pdf";
            return File(pdfBytes, "application/pdf", fileName);
        }

        [HttpGet("slots")]
        public async Task<IActionResult> GetSlots([FromQuery] int serviceId)
        {
            List<SlotDateResponseDto> slots = await _slotService.GetAvailableSlotsAsync(serviceId);
            return SuccessResponse(slots);
        }

        [AllowAnonymous]
        [HttpGet("checkout-summary")]
        public async Task<IActionResult> GetCheckoutSummary(
            [FromQuery] int serviceId,
            [FromQuery] string? couponCode
        )
        {
            CheckoutSummaryResponseDto summary = await _bookingService.GetCheckoutSummaryAsync(
                serviceId,
                couponCode
            );
            return SuccessResponse(summary);
        }

        [AllowAnonymous]
        [HttpGet("offers")]
        public async Task<IActionResult> GetActiveOffers(
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 5,
            CancellationToken cancellationToken = default
        )
        {
            int? customerId = await GetOptionalCustomerIdAsync(); // ← async now
            PagedResult<OfferResponseDto> result = await _bookingService.GetActiveOffersPagedAsync(
                customerId,
                pageNumber,
                pageSize,
                cancellationToken
            );
            return SuccessResponse(result);
        }

        // ── replaces the old sync GetOptionalCustomerId() ──────────────────
        private async Task<int?> GetOptionalCustomerIdAsync()
        {
            AuthenticateResult result = await HttpContext.AuthenticateAsync("CustomerScheme");

            if (!result.Succeeded)
                return null;

            string? value =
                result.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? result.Principal?.FindFirst("sub")?.Value;

            if (int.TryParse(value, out int id))
                return id;

            return null;
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPost("apply-coupon")]
        public async Task<IActionResult> ApplyCoupon([FromBody] ApplyCouponRequestDto request)
        {
            int customerId = GetCustomerId();
            ApplyCouponResponseDto result = await _bookingService.ApplyCouponAsync(
                customerId,
                request
            );
            return SuccessResponse(result);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBookingRequestDto request)
        {
            int customerId = GetCustomerId();
            BookingResponseDto booking = await _bookingService.CreateAsync(customerId, request);
            return CreatedResponse(booking);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            int customerId = GetCustomerId();
            BookingResponseDto booking = await _bookingService.GetByIdAsync(customerId, id);
            return SuccessResponse(booking);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPost("reserve-slot")]
        public async Task<IActionResult> ReserveSlot([FromBody] ReserveSlotRequestDto request)
        {
            int customerId = GetCustomerId();
            ReserveSlotResponseDto result = await _bookingService.ReserveSlotAsync(
                customerId,
                request
            );
            return CreatedResponse(result);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPost("release-slot")]
        public async Task<IActionResult> ReleaseSlot([FromBody] ReleaseSlotRequestDto request)
        {
            int customerId = GetCustomerId();
            await _bookingService.ReleaseSlotAsync(customerId, request);
            return SuccessResponse(ApiMessages.SlotReleasedSuccessfully);
        }

        [Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
        [HttpPost("{id:int}/cancel")]
        public async Task<IActionResult> Cancel(int id)
        {
            int customerId = GetCustomerId();
            await _bookingService.CancelAsync(customerId, id);
            return SuccessResponse("Booking cancelled successfully.");
        }
    }
}