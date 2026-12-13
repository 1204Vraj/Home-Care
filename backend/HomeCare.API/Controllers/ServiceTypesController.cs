using HomeCare.API.DTOs.ServiceType;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]

public class ServiceTypesController : ControllerBase
{
    private readonly IServiceTypeService _service;

    public ServiceTypesController(IServiceTypeService service)
    {
        _service = service;
    }
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<ServiceTypeResponseDto>>), 200)]
    public async Task<IActionResult> GetAll([FromQuery] PageRequest pageRequest)
    {
        string baseUrl = GetBaseUrl();
        PagedResult<ServiceTypeResponseDto> data = await _service.GetAllAsync(baseUrl, pageRequest);
        return Ok(new ApiResponse<PagedResult<ServiceTypeResponseDto>>(true, 200, "Success", data));
    }
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<ServiceTypeResponseDto>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(int id)
    {
        string baseUrl = GetBaseUrl();
        ServiceTypeResponseDto? item = await _service.GetByIdAsync(id, baseUrl);

        if (item is null)
            return NotFound(new ApiResponse<ServiceTypeResponseDto>(false, 404, "Service Type not found."));


        return Ok(new ApiResponse<ServiceTypeResponseDto>(true, 200, "Success", item));
    }
    [HttpPost]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ApiResponse<ServiceTypeResponseDto>), 201)]
    [ProducesResponseType(typeof(ApiResponse<ServiceTypeResponseDto>), 400)]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> Create([FromForm] CreateServiceTypeRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiResponse<ServiceTypeResponseDto>(false, 400, GetModelStateErrors()));


        string baseUrl = GetBaseUrl();
        (bool success, string message, ServiceTypeResponseDto? data) = await _service.CreateAsync(request, baseUrl);

        if (!success)
            return BadRequest(new ApiResponse<ServiceTypeResponseDto>(false, 400, message));

        return CreatedAtAction(
            nameof(GetById),
            new { id = data!.Id },
            new ApiResponse<ServiceTypeResponseDto>(true, 201, message, data));
    }
    [HttpPut("{id:int}")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(ApiResponse<ServiceTypeResponseDto>), 200)]
    [ProducesResponseType(typeof(ApiResponse<ServiceTypeResponseDto>), 400)]
    [ProducesResponseType(404)]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> Update(
        int id,
        [FromForm] UpdateServiceTypeRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(new ApiResponse<ServiceTypeResponseDto>(false, 400, GetModelStateErrors()));


        string baseUrl = GetBaseUrl();
        (bool success, string message, ServiceTypeResponseDto? data) = await _service.UpdateAsync(id, request, baseUrl);

        if (!success && data is null)
        {
            if (message.Contains("not found", StringComparison.OrdinalIgnoreCase))
                return NotFound(new ApiResponse<ServiceTypeResponseDto>(false, 404, message));

            return BadRequest(new ApiResponse<ServiceTypeResponseDto>(false, 400, message));
        }

        return Ok(new ApiResponse<ServiceTypeResponseDto>(true, 200, message, data));
    }
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    [ProducesResponseType(404)]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> Delete(int id)
    {
        (bool success, string message) = await _service.DeleteAsync(id);

        if (!success)
            return NotFound(new ApiResponse<object>(false, 404, message));

        return Ok(new ApiResponse<object>(true, 200, message));
    }

    private string GetBaseUrl() =>
        $"{Request.Scheme}://{Request.Host}";

    private string GetModelStateErrors() =>
        string.Join(" | ", ModelState.Values
            .SelectMany(v => v.Errors)
            .Select(e => e.ErrorMessage));
}