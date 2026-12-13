using HomeCare.API.Common.Constants;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServicesController : BaseController
    {
        private readonly IServiceService _service;

        public ServicesController(IServiceService service)
        {
            _service = service;
        }

        [HttpPost("list")]
        public async Task<IActionResult> GetAll([FromBody] ServiceFilterRequest filter)
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            PagedResult<ServiceResponseDto> result = await _service.GetAllAsync(filter, baseUrl);

            return SuccessResponse(result);
        }

        [HttpGet("subcategory/{subCategoryId}")]
        public async Task<IActionResult> GetBySubCategory(
            int subCategoryId,
            [FromQuery] PageRequest pageRequest
        )
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";
            PagedResult<ServiceResponseDto> result =
                await _service.GetServicesBySubCategoryPagedAsync(
                    subCategoryId,
                    pageRequest,
                    baseUrl
                );
            return SuccessResponse(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            ServiceResponseDto result = await _service.GetByIdAsync(id, baseUrl);

            return SuccessResponse(result);
        }

        [HttpGet("service-type/{serviceTypeId}")]
        public async Task<IActionResult> GetByServiceType(int serviceTypeId)
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";

            List<ServiceResponseDto> result = await _service.GetServicesByServiceTypeAsync(
                serviceTypeId,
                baseUrl
            );

            return SuccessResponse(result);
        }

        [HttpGet("category/{categoryId}")]
        public async Task<IActionResult> GetByCategory(
            int categoryId,
            [FromQuery] PageRequest pageRequest
        )
        {
            string baseUrl = $"{Request.Scheme}://{Request.Host}";
            PagedResult<ServiceResponseDto> result = await _service.GetServicesByCategoryPagedAsync(
                categoryId,
                pageRequest,
                baseUrl
            );
            return SuccessResponse(result);
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create(
            [FromForm] CreateServiceRequestDto dto,
            [FromForm] List<IFormFile>? images
        )
        {
            int id = await _service.CreateAsync(dto, images);

            return CreatedResponse(new { id });
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> Update(
            int id,
            [FromForm] UpdateServiceRequestDto dto,
            [FromForm] List<IFormFile>? images
        )
        {
            await _service.UpdateAsync(id, dto, images);

            return SuccessResponse<object>(null, ApiMessages.UpdatedSuccessfully);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);

            return SuccessResponse<object>(null, ApiMessages.DeletedSuccessfully);
        }

        [HttpPatch("{id}/toggle-availability")]
        [Authorize]
        public async Task<IActionResult> ToggleAvailability(int id)
        {
            await _service.ToggleAvailabilityAsync(id);

            return SuccessResponse<object>(null, ApiMessages.UpdatedSuccessfully);
        }

        [HttpPatch("{id}/availability")]
        [Authorize]
        public async Task<IActionResult> SetAvailability(int id, [FromBody] bool isActive)
        {
            await _service.UpdateAvailabilityAsync(id, isActive);

            return SuccessResponse<object>(null, ApiMessages.UpdatedSuccessfully);
        }
    }
}
