using HomeCare.API.Models.DTOs;
using HomeCare.API.Models;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
namespace HomeCare.API.Services.Interfaces;

public interface IContactService
{
    Task<ContactUsResponseDto> SubmitAsync(ContactUsRequestDto dto);

    Task<IEnumerable<ContactUsListItemDto>> GetAllAsync();

    Task<PagedResult<ContactUsListItemDto>> GetPagedAsync(SupportFilterRequest request);
}