using HomeCare.API.Common.Constants;
using HomeCare.API.Controllers;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[Route("api/[controller]")]
[ApiController]
[Produces("application/json")]

public class CategoryController : BaseController
{
    private readonly ICategoryService _service;

    public CategoryController(ICategoryService service)
    {
        _service = service;
    }

    [HttpGet("service-type/{serviceTypeId}")]
    public async Task<IActionResult> GetCategories(int serviceTypeId, [FromQuery] PageRequest pageRequest)
    {
        PagedResult<Category> result = await _service.GetCategories(serviceTypeId, pageRequest);
        return SuccessResponse(result, ApiMessages.RequestSuccessful);
    }

    [HttpPost]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> AddCategory(CreateCategoryRequestDto dto)
    {
        await _service.AddCategory(dto);
        return SuccessResponse((object?)null, ApiMessages.CreatedSuccessfully);
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        await _service.DeleteCategory(id);
        return SuccessResponse<object>(null, ApiMessages.EntityDeleted("Category"));
    }
}