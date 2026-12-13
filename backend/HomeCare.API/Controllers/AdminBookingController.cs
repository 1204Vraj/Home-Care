using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/admin/bookings")]
    [ApiController]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public class AdminBookingController : BaseController
    {
        private readonly IAdminBookingService _service;

        public AdminBookingController(IAdminBookingService service)
        {
            _service = service;
        }

        [HttpGet("summaries")]
        public async Task<IActionResult> GetSummaries(
            [FromQuery] CustomerBookingFilterRequest request,
            CancellationToken cancellationToken
        )
        {
            PagedResult<CustomerBookingSummaryDto> result =
                await _service.GetCustomerBookingSummariesAsync(request, cancellationToken);
            return SuccessResponse(result);
        }

        [HttpGet("details/{customerId:int}")]
        public async Task<IActionResult> GetDetails(
            int customerId,
            [FromQuery] string paymentMethod,
            [FromQuery] int? bookingStatus,
            [FromQuery] string? serviceType,
            [FromQuery] DateTime? date,
            [FromQuery] string? time,
            CancellationToken cancellationToken,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 5
        )
        {
            TimeSpan? parsedTime = null;
            if (!string.IsNullOrWhiteSpace(time) && TimeSpan.TryParse(time, out TimeSpan t))
                parsedTime = t;

            PagedResult<CustomerBookingDetailDto> result = await _service.GetBookingDetailsAsync(
                customerId,
                paymentMethod,
                bookingStatus,
                serviceType,
                date,
                parsedTime,
                pageNumber,
                pageSize,
                cancellationToken
            );
            return SuccessResponse(result);
        }

        [HttpDelete("customer/{customerId:int}")]
        public async Task<IActionResult> DeleteCustomer(
            int customerId,
            CancellationToken cancellationToken
        )
        {
            await _service.DeleteCustomerAsync(customerId, cancellationToken);
            return SuccessResponse<object>(null, ApiMessages.DeletedSuccessfully);
        }

        [HttpGet("{bookingId:int}/available-partners")]
        public async Task<IActionResult> GetAvailablePartners(
            int bookingId,
            CancellationToken cancellationToken
        )
        {
            List<AvailablePartnerDto> result = await _service.GetAvailablePartnersForBookingAsync(
                bookingId,
                cancellationToken
            );
            return SuccessResponse(result);
        }
    }
}
