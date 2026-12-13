using HomeCare.API.Common.Constants;
using HomeCare.API.Constants;
using HomeCare.API.Data;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Helpers.Extensions;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace HomeCare.API.Services
{
    public class AdminServicePartnerService(
        IServicePartnerRepository servicePartnerRepository,
        IBookingRepository bookingRepository,
        AppDbContext context) : IAdminServicePartnerService
    {
        private readonly IServicePartnerRepository _servicePartnerRepository = servicePartnerRepository;
        private readonly IBookingRepository _bookingRepository = bookingRepository;
        private readonly AppDbContext _context = context;

        public async Task<PagedResult<ServicePartnerListDto>> GetServicePartners(GetServicePartnersRequest request)
        {
            if (request.PageNumber < 1) request.PageNumber = 1;
            if (request.PageSize < 1) request.PageSize = 10;

            bool sortByJobs = request.SortBy?.ToLower() == "jobscompleted";
            bool isDesc = request.SortDirection?.ToLower() == "desc";

            request.SortBy = sortByJobs
                ? "Id"
                : (!string.IsNullOrWhiteSpace(request.SortBy)
                    ? char.ToUpper(request.SortBy[0]) + request.SortBy.Substring(1)
                    : "Id");

            Expression<Func<ServicePartner, bool>> predicate = x => !x.IsDeleted;

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                string search = request.Search.ToLower();
                predicate = predicate.And(x =>
                    x.FullName.ToLower().Contains(search) ||
                    x.Email.ToLower().Contains(search) ||
                    x.Mobile.Contains(search)
                );
            }

            if (request.ServiceTypeId.HasValue)
                predicate = predicate.And(x => x.ServiceTypeId == request.ServiceTypeId.Value);

            if (!string.IsNullOrWhiteSpace(request.Status) &&
            Enum.TryParse<PartnerStatus>(request.Status, true, out var parsedStatus))
            {
                predicate = predicate.And(x => x.Status == parsedStatus);
            }

            PagedResult<ServicePartnerListDto> pagedResult = await _servicePartnerRepository.GetPagedAsync(
                predicate: predicate,
                selector: x => new ServicePartnerListDto
                {
                    Id = x.Id,
                    FullName = x.FullName,
                    Mobile = x.Mobile,
                    Email = x.Email,
                    PermanentAddress = x.PermanentAddress,
                    ServiceType = x.ServiceType != null ? x.ServiceType.Name : null,
                    Status = x.Status.ToString()
                },
                pageRequest: request,
                includes: query => query.IgnoreQueryFilters()
            );

            List<int> ids = pagedResult.Items.Select(x => x.Id).ToList();
            Dictionary<int, int> jobCounts = await _bookingRepository.GetCompletedJobCountsByPartnerIdsAsync(ids);

            foreach (ServicePartnerListDto partner in pagedResult.Items)
                partner.JobsCompleted = jobCounts.TryGetValue(partner.Id, out int count) ? count : 0;

            if (request.MinJobsCompleted.HasValue)
                pagedResult.Items = pagedResult.Items.Where(x => x.JobsCompleted >= request.MinJobsCompleted.Value).ToList();

            if (request.MaxJobsCompleted.HasValue)
                pagedResult.Items = pagedResult.Items.Where(x => x.JobsCompleted <= request.MaxJobsCompleted.Value).ToList();

            if (sortByJobs)
            {
                pagedResult.Items = isDesc
                    ? pagedResult.Items.OrderByDescending(x => x.JobsCompleted).ToList()
                    : pagedResult.Items.OrderBy(x => x.JobsCompleted).ToList();
            }

            return pagedResult;
        }
        public async Task ToggleServicePartnerStatus(int id, PartnerStatus status)
        {
            ServicePartner? partner = await _servicePartnerRepository
                .FirstOrDefaultAsync(x => x.Id == id);

            if (partner == null)
                throw new NotFoundException(ApiMessages.EntityNotFound(ApiMessages.ServicePartner));

            partner.Status = status;

            _servicePartnerRepository.Update(partner);
            await _servicePartnerRepository.SaveChangesAsync();
        }

        public async Task DeleteServicePartner(int id)
        {
            ServicePartner? partner = await _servicePartnerRepository.FirstOrDefaultAsync(x => x.Id == id);
            if (partner == null)
                throw new NotFoundException(ApiMessages.EntityNotFound(ApiMessages.ServicePartner));

            partner.IsDeleted = true;
            _servicePartnerRepository.Update(partner);
            await _servicePartnerRepository.SaveChangesAsync();
        }

        public async Task<PagedResult<PartnerAssignedServiceDto>> GetAssignedServicesAsync(
            int partnerId,
            GetPartnerAssignedServicesRequest request)
        {
            ServicePartner? partner = await _servicePartnerRepository
                .FirstOrDefaultAsync(x => x.Id == partnerId && !x.IsDeleted);

            if (partner == null)
                throw new NotFoundException(ApiMessages.EntityNotFound(ApiMessages.ServicePartner));

            if (partner.Status == PartnerStatus.Rejected || partner.Status == PartnerStatus.Pending)
                throw new BadRequestException(ApiMessages.ServicePartnerRejectedOrPending);

            if (request.PageNumber < 1) request.PageNumber = 1;
            if (request.PageSize < 1) request.PageSize = 10;

            IQueryable<Booking> query = _context.Bookings
                .Include(b => b.Service)
                .Include(b => b.Customer)
                .Where(b => b.ServicePartnerId == partnerId && (b.BookingStatus == BookingStatus.Completed || !b.IsDeleted));

            if (request.Date.HasValue)
                query = query.Where(b => b.SlotDate == request.Date.Value.Date);

            if (!string.IsNullOrWhiteSpace(request.Time) &&
                TimeSpan.TryParse(request.Time, out TimeSpan parsedTime))
                query = query.Where(b => b.SlotTime == parsedTime);

            if (request.BookingStatus.HasValue)
                query = query.Where(b => b.BookingStatus == request.BookingStatus.Value);

            bool isDesc = request.SortDirection?.ToLower() == "desc";

            query = request.SortBy?.ToLower() switch
            {
                "servicename" when !isDesc => query.OrderBy(b => b.Service.ServiceName),
                "servicename" => query.OrderByDescending(b => b.Service.ServiceName),
                "customername" when !isDesc => query.OrderBy(b => b.Customer.Name),
                "customername" => query.OrderByDescending(b => b.Customer.Name),
                "datetime" when !isDesc => query.OrderBy(b => b.SlotDate).ThenBy(b => b.SlotTime),
                "datetime" => query.OrderByDescending(b => b.SlotDate).ThenByDescending(b => b.SlotTime),
                _ when !isDesc => query.OrderByDescending(b => b.SlotDate).ThenByDescending(b => b.SlotTime),
                _ => query.OrderBy(b => b.SlotDate).ThenBy(b => b.SlotTime),
            };

            int totalCount = await query.CountAsync();

            List<PartnerAssignedServiceDto> items = await query
                .Select(b => new PartnerAssignedServiceDto
                {
                    BookingId = b.Id,
                    ServiceName = b.Service.ServiceName,
                    CustomerName = b.Customer.Name ?? string.Empty,
                    SlotDate = b.SlotDate,
                    SlotTime = b.SlotTime,
                    ServiceAddress = string.Concat(
                        b.HouseNumber, ", ", b.AddressLine,
                        b.City != null ? ", " + b.City : string.Empty),
                    BookingStatus = b.BookingStatus.ToString()
                })
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            return new PagedResult<PartnerAssignedServiceDto>
            {
                Items = items,
                TotalCount = totalCount
            };
        }

    }
}