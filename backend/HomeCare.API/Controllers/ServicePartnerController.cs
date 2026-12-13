using FluentValidation;
using FluentValidation.Results;
using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/[controller]")]
    public class ServicePartnerController : BaseController
    {
        private readonly IServicePartnerService _service;
        private readonly IValidator<RegisterServicePartnerRequest> _validator;

        public ServicePartnerController(
            IServicePartnerService service,
            IValidator<RegisterServicePartnerRequest> validator)
        {
            _service = service;
            _validator = validator;
        }
        [HttpPost("register")]
        [AllowAnonymous]
        [Consumes("multipart/form-data")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Register([FromForm] RegisterServicePartnerRequest request)
        {
            ValidationResult validation = await _validator.ValidateAsync(request);

            if (!validation.IsValid)
            {
                Dictionary<string, string[]> errors = validation.Errors
                    .GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());

                return ValidationProblem(new ValidationProblemDetails(errors)
                {
                    Title = "One or more validation errors occurred.",
                    Status = StatusCodes.Status400BadRequest
                });
            }

            RegisterServicePartnerResponse result = await _service.RegisterAsync(request);

            if (!result.Success)
            {
                if (result.Message.Contains("already exists", StringComparison.OrdinalIgnoreCase))
                    return Conflict(new { message = result.Message });

                return BadRequest(new { message = result.Message });
            }

            return CreatedResponse(result, ApiMessages.CreatedSuccessfully);
        }

        [HttpGet]
        //[Authorize]
        [ProducesResponseType(typeof(PagedResult<ServicePartnerListResponse>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll(
            [FromQuery] PageRequest pageRequest,
            [FromQuery] PartnerStatus? status = null)
        {
            string? search = pageRequest.Search?.ToLower();

            PagedResult<ServicePartnerListResponse> result = await _service.GetPagedAsync(
                predicate: sp =>
                    !sp.IsDeleted &&
                    (!status.HasValue || sp.Status == status.Value) &&
                    (string.IsNullOrWhiteSpace(search) ||
                        sp.FullName.ToLower().Contains(search) ||
                        sp.Email.ToLower().Contains(search) ||
                        sp.Mobile.Contains(search)),
                selector: sp => new ServicePartnerListResponse
                {
                    Id = sp.Id,
                    FullName = sp.FullName,
                    Mobile = sp.Mobile,
                    Email = sp.Email,
                    Address = sp.PermanentAddress,
                    Job = sp.ServiceType != null ? sp.ServiceType.Name : string.Empty,
                    JobsCompleted = null,
                    Status = sp.Status.ToString()
                },
                pageRequest: pageRequest);

            return SuccessResponse(result);
        }
        [HttpGet("{id:int}")]
        //[Authorize]
        [ProducesResponseType(typeof(ServicePartnerDetailResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            return SuccessResponse(result);
        }

        [HttpPut("{id:int}/approve")]
        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Approve(int id)
        {
            var (success, message) = await _service.ApproveAsync(id);
            return success
                ? SuccessResponse(new { message })
                : BadRequest(new { message });
        }

        [HttpPut("{id:int}/reject")]
        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Reject(int id)
        {
            var (success, message) = await _service.RejectAsync(id);
            return success
                ? SuccessResponse(new { message })
                : BadRequest(new { message });
        }

        [HttpPut("{id:int}/deactivate")]
        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Deactivate(int id)
        {
            var (success, message) = await _service.DeactivateAsync(id);
            return success
                ? SuccessResponse(new { message })
                : BadRequest(new { message });
        }

        [HttpPut("{id:int}/reactivate")]
        [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Reactivate(int id)
        {
            var (success, message) = await _service.ReactivateAsync(id);
            return success
                ? SuccessResponse(new { message })
                : BadRequest(new { message });
        }
    }
}