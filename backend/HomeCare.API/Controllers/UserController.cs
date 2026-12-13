using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Services.Interfaces;
using HomeCare.API.Models;
using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.DTOs.ResponseDTO;

namespace HomeCare.API.Controllers
{
    [ApiController]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    [Route("api/admin/users")]
    public class UserController : BaseController
    {
        private readonly IAdminCustomerService _adminCustomerService;
        private readonly IAdminServicePartnerService _adminServicePartnerService;
        private readonly IAdminService _adminService;
        public UserController(
            IAdminCustomerService adminCustomerService,
            IAdminServicePartnerService adminServicePartnerService, IAdminService adminService)
        {
            _adminCustomerService = adminCustomerService;
            _adminServicePartnerService = adminServicePartnerService;
            _adminService = adminService;
        }

        [HttpGet("customers")]
        public async Task<IActionResult> GetCustomers([FromQuery] GetCustomersRequest request)
        {
            PagedResult<CustomerListDto> result = await _adminCustomerService.GetCustomers(request);
            return SuccessResponse(result);
        }

        [HttpPost("customers")]
        public async Task<IActionResult> AddCustomer([FromBody] AddCustomerRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _adminCustomerService.AddCustomer(request);
            return SuccessResponse<object>(null, ApiMessages.CustomerAdded);
        }

        [HttpPatch("customers/{id}/block")]
        public async Task<IActionResult> BlockCustomer(int id, [FromBody] BlockCustomerRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            await _adminCustomerService.BlockCustomer(id, request.IsActive);
            return SuccessResponse<object>(null, ApiMessages.CustomerStatusUpdated);
        }

        [HttpDelete("customers/{id}")]
        public async Task<IActionResult> DeleteCustomer(int id)
        {
            await _adminCustomerService.DeleteCustomer(id);
            return SuccessResponse<object>(null, ApiMessages.CustomerDeleted);
        }

        [HttpGet("partners")]
        public async Task<IActionResult> GetServicePartners([FromQuery] GetServicePartnersRequest request)
        {
            PagedResult<ServicePartnerListDto> result =
                await _adminServicePartnerService.GetServicePartners(request);

            return SuccessResponse(result, ApiMessages.ServicePartnerFetched);
        }

        [HttpPost("partners/{id}/assigned-services")]
        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        public async Task<IActionResult> GetPartnerAssignedServices(
            int id,
            [FromBody] GetPartnerAssignedServicesRequest request)
        {
            PagedResult<PartnerAssignedServiceDto> result =
                await _adminServicePartnerService.GetAssignedServicesAsync(id, request);

            return SuccessResponse(result, ApiMessages.RequestSuccessful);
        }

        [HttpPatch("partners/{id}/toggle")]
        public async Task<IActionResult> ToggleServicePartnerStatus(
            int id,
            [FromBody] ToggleServicePartnerRequest request)
        {
            await _adminServicePartnerService.ToggleServicePartnerStatus(id, request.Status);
            return SuccessResponse(ApiMessages.ServicePartnerStatusUpdated);
        }

        [HttpDelete("partners/{id}")]
        public async Task<IActionResult> DeleteServicePartner(int id)
        {
            await _adminServicePartnerService.DeleteServicePartner(id);
            return SuccessResponse(ApiMessages.ServicePartnerDeleted);
        }

        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<PagedResult<AdminListResponse>>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll([FromQuery] AdminFilterRequest request)
        {
            PagedResult<AdminListResponse> result = await _adminService.GetAdminsAsync(request);
            return Ok(new ApiResponse<PagedResult<AdminListResponse>>(true, StatusCodes.Status200OK, ApiMessages.RequestSuccessful, result));
        }
        [HttpGet("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<AdminResponse>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetById(int id)
        {
            AdminResponse admin = await _adminService.GetAdminByIdAsync(id);
            return Ok(new ApiResponse<AdminResponse>(true, StatusCodes.Status200OK, ApiMessages.RequestSuccessful, admin));
        }
        [HttpPost]
        [ProducesResponseType(typeof(ApiResponse<AdminResponse>), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> Create([FromBody] CreateAdminRequest request)
        {
            AdminResponse created = await _adminService.CreateAdminAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = created.Id },
                new ApiResponse<AdminResponse>(true, StatusCodes.Status201Created, ApiMessages.AdminCreatedSuccessfully, created));
        }
        [HttpPut("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<AdminResponse>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAdminRequest request)
        {
            AdminResponse updated = await _adminService.UpdateAdminAsync(id, request);
            return Ok(new ApiResponse<AdminResponse>(true, StatusCodes.Status200OK, ApiMessages.AdminUpdatedSuccessfully, updated));
        }
        [HttpDelete("{id:int}")]
        [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Delete(int id)
        {
            await _adminService.DeleteAdminAsync(id);
            return Ok(new ApiResponse<string>(true, StatusCodes.Status200OK, ApiMessages.AdminDeletedSuccessfully));
        }

        [HttpGet("customers/{id:int}")]
        public async Task<IActionResult> GetCustomerDetail(int id)
        {
            Models.DTOs.ResponseDTO.AdminCustomerDetailResponseDto result = await _adminCustomerService.GetCustomerDetailAsync(id);
            return SuccessResponse(result);
        }

        [HttpGet("customers/{id:int}/bookings")]
        public async Task<IActionResult> GetCustomerBookings(
            int id, [FromQuery] AdminBookingFilterRequestDto filter)
        {
            Models.Response.PagedResult<Models.DTOs.ResponseDTO.AdminBookingGridItemResponseDto> result = await _adminCustomerService.GetCustomerBookingsAsync(id, filter);
            return SuccessResponse(result);
        }

        [HttpGet("customers/{id:int}/bookings/service-types")]
        public async Task<IActionResult> GetCustomerServiceTypes(int id)
        {
            List<string> result = await _adminCustomerService.GetCustomerServiceTypesAsync(id);
            return SuccessResponse(result);
        }

        [HttpGet("experts/available")]
        public async Task<IActionResult> GetAvailableExperts(
            [FromQuery] int serviceId,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10)
        {
            var result = await _adminCustomerService
                .GetAvailableExpertsAsync(serviceId, pageNumber, pageSize);

            return SuccessResponse(result);
        }

        [HttpPatch("bookings/{bookingId:int}/complete")]
        public async Task<IActionResult> CompleteBooking(int bookingId)
        {
            await _adminCustomerService.CompleteBookingAsync(bookingId);
            return SuccessResponse("Booking marked as completed.");
        }

        [HttpPatch("bookings/{bookingId:int}/cancel")]
        public async Task<IActionResult> CancelBooking(
            int bookingId, [FromBody] CancelBookingRequestDto request)
        {
            await _adminCustomerService.CancelBookingAsync(bookingId, request.Reason);
            return SuccessResponse("Booking cancelled successfully.");
        }

        [HttpDelete("bookings/{bookingId:int}")]
        public async Task<IActionResult> DeleteBooking(int bookingId)
        {
            await _adminCustomerService.DeleteBookingAsync(bookingId);
            return SuccessResponse("Booking deleted successfully.");
        }

        [HttpPatch("bookings/{bookingId:int}/change-expert")]
        public async Task<IActionResult> AssignOrChangeExpert(
            int bookingId, [FromBody] AssignExpertRequestDto request)
        {
            await _adminCustomerService.AssignOrChangeExpertAsync(bookingId, request.ExpertId);
            return SuccessResponse("Expert assigned successfully.");
        }
    }
}