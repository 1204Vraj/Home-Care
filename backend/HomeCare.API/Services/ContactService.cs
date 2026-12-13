using HomeCare.API.Services.Interfaces;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Entities;
using HomeCare.API.Common.Constants;
using HomeCare.API.Models;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
namespace HomeCare.API.Services;

public class ContactService : IContactService
{
    private readonly IGenericRepository<ContactUs> _repo;
    private readonly IUnitOfWork _unitOfWork;

    public ContactService(
        IGenericRepository<ContactUs> repo,
        IUnitOfWork unitOfWork)
    {
        _repo = repo;
        _unitOfWork = unitOfWork;
    }

    public async Task<ContactUsResponseDto> SubmitAsync(ContactUsRequestDto dto)
    {
        ContactUs entity = new ContactUs
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            Message = dto.Message
        };

        await _repo.AddAsync(entity);
        await _unitOfWork.SaveAsync();

        return new ContactUsResponseDto
        {
            Success = true,
            Message = ApiMessages.SubmitSuccess
        };
    }

    public async Task<IEnumerable<ContactUsListItemDto>> GetAllAsync()
    {
        IEnumerable<ContactUs> rows = await _repo.GetAllAsync();
        return rows
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new ContactUsListItemDto
            {
                Id = c.Id,
                FirstName = c.FirstName,
                LastName = c.LastName,
                Email = c.Email,
                Phone = c.Phone,
                Message = c.Message,
                CreatedAt = c.CreatedAt
            });
    }

    public async Task<PagedResult<ContactUsListItemDto>> GetPagedAsync(SupportFilterRequest request)
    {
        string sortBy = request.SortBy switch
        {
            "ticketId" => "Id",
            "userName" => "FirstName",
            "firstName" => "FirstName",
            "email" => "Email",
            "mobile" => "Phone",
            "description" => "Message",
            "submissionDate" => "CreatedAt",
            _ => "Id"
        };

        DateTime? startDate = null;
        DateTime? endDate = null;

        if (request.SubmissionDate.HasValue)
        {
            startDate = DateTime.SpecifyKind(request.SubmissionDate.Value.Date, DateTimeKind.Utc);
            endDate = startDate.Value.AddDays(1);
        }

        return await _repo.GetPagedAsync(
            x =>
                (string.IsNullOrEmpty(request.UserName) ||
                 x.FirstName.Contains(request.UserName) ||
                 x.LastName.Contains(request.UserName)) &&

                (!startDate.HasValue ||
                 (x.CreatedAt >= startDate.Value &&
                  x.CreatedAt < endDate.Value)),

            x => new ContactUsListItemDto
            {
                Id = x.Id,
                FirstName = x.FirstName,
                LastName=x.LastName,
                Email = x.Email,
                Phone = x.Phone,
                Message = x.Message,
                CreatedAt = x.CreatedAt
            },

            new PageRequest
            {
                PageNumber = request.PageNumber,
                PageSize = request.PageSize,
                SortBy = sortBy,
                SortDirection = string.IsNullOrEmpty(request.SortDirection)
                    ? SystemConstants.Asc
                    : request.SortDirection
            }
        );
    }
}