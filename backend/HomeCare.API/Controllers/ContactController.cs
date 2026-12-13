using HomeCare.API.Services.Interfaces;
using HomeCare.API.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Common.Constants;
namespace HomeCare.API.Controllers;

using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.Request;

[ApiController]
[Route("api/contact")]
public class ContactController : BaseController
{
    private readonly IContactService _svc;

    public ContactController(IContactService svc)
    {
        _svc = svc;
    }

    [HttpPost]
    public async Task<IActionResult> Submit([FromBody] ContactUsRequestDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        ContactUsResponseDto result = await _svc.SubmitAsync(dto);
        return SuccessResponse(result, ApiMessages.SubmitSuccess);
    }

    [HttpGet("admin/paged")]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public async Task<IActionResult> GetPaged([FromQuery] SupportFilterRequest request)
    {
        Models.Response.PagedResult<ContactUsListItemDto> result = await _svc.GetPagedAsync(request);
        return SuccessResponse(result);
    }
}