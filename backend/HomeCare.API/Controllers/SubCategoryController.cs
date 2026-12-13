using HomeCare.API.Controllers;
using HomeCare.API.Common.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Entities;
using HomeCare.API.Helpers.Constants;

[Route("api/[controller]")]
[ApiController]
[Produces("application/json")]

public class SubCategoryController : BaseController
{
    private readonly ISubCategoryService _service;

    public SubCategoryController(ISubCategoryService service)
    {
        _service = service;
    }

    [HttpGet("{categoryId}")]
    public async Task<IActionResult> GetSubCategories(int categoryId, [FromQuery] PageRequest pageRequest)
    {
        PagedResult<SubCategory> result = await _service.GetSubCategories(categoryId, pageRequest);
        return SuccessResponse(result, ApiMessages.RequestSuccessful);
    }

    [HttpPost]                                       // /api/subcategory
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> AddSubCategory(CreateSubCategoryRequestDto dto)
    {
        await _service.AddSubCategory(dto);
        return SuccessResponse<object>(null, ApiMessages.CreatedSuccessfully);
    }

    [HttpDelete("{id}")]                             // /api/subcategory/{id}
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> DeleteSubCategory(int id)
    {
        await _service.DeleteSubCategory(id);
        return SuccessResponse<object>(null, ApiMessages.EntityDeleted("SubCategory"));
    }
}