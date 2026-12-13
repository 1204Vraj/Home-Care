using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class AdminBookingRepository : IAdminBookingRepository
    {
        private readonly AppDbContext _context;

        public AdminBookingRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<CustomerBookingSummaryDto>> GetCustomerBookingSummariesAsync(
            CustomerBookingFilterRequest request,
            CancellationToken cancellationToken = default
        )
        {
            IQueryable<Booking> grouped = _context
                .Bookings.IgnoreQueryFilters().Include(b => b.Customer)
                .Include(b => b.Payment)
                .Include(b => b.Service)
                    .ThenInclude(s => s.SubCategory)
                        .ThenInclude(sc => sc.Category)
                            .ThenInclude(c => c.ServiceType)
                          
                .Where(b => !b.IsDeleted && !b.Customer.IsDeleted)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.ServiceType))
                grouped = grouped.Where(b =>
                    b.Service.SubCategory.Category.ServiceType.Name == request.ServiceType
                );

            if (request.Date.HasValue)
                grouped = grouped.Where(b => b.SlotDate.Date == request.Date.Value.Date);

            if (request.Time.HasValue)
                grouped = grouped.Where(b => b.SlotTime == request.Time.Value);

            if (request.PaymentMethod.HasValue)
                grouped = grouped.Where(b =>
                    b.Payment != null && (int)b.Payment.PaymentMethod == request.PaymentMethod.Value
                );

            if (request.BookingStatus.HasValue)
                grouped = grouped.Where(b => (int)b.BookingStatus == request.BookingStatus.Value);

            IQueryable<CustomerBookingSummaryDto> summaryQuery = grouped
                .GroupBy(b => new
                {
                    b.CustomerId,
                    PaymentMethod = b.Payment != null ? b.Payment.PaymentMethod.ToString() : "N/A",
                })
                .Select(g => new CustomerBookingSummaryDto
                {
                    CustomerId = g.Key.CustomerId,
                    CustomerName = g.First().Customer.Name ?? string.Empty,
                    MobileNumber = g.First().Customer.ContactNumber ?? string.Empty,
                    Email = g.First().Customer.Email,
                    Address = g.First().AddressLine + ", " + g.First().City,
                    TotalBookedServices = g.Count(),
                    TotalBookingAmount = g.Sum(b => b.TotalAmount),
                    PaymentMethod = g.Key.PaymentMethod,
                });

            if (request.MinBookings.HasValue)
                summaryQuery = summaryQuery.Where(s =>
                    s.TotalBookedServices >= request.MinBookings.Value
                );
            if (request.MaxBookings.HasValue)
                summaryQuery = summaryQuery.Where(s =>
                    s.TotalBookedServices <= request.MaxBookings.Value
                );

            if (request.MinAmount.HasValue)
                summaryQuery = summaryQuery.Where(s =>
                    s.TotalBookingAmount >= request.MinAmount.Value
                );
            if (request.MaxAmount.HasValue)
                summaryQuery = summaryQuery.Where(s =>
                    s.TotalBookingAmount <= request.MaxAmount.Value
                );

            int totalCount = await summaryQuery.CountAsync(cancellationToken);

            summaryQuery = request.SortBy?.ToLower() switch
            {
                "customername" => request.SortDirection == "desc"
                    ? summaryQuery.OrderByDescending(s => s.CustomerName)
                    : summaryQuery.OrderBy(s => s.CustomerName),
                "totalbookingamount" => request.SortDirection == "desc"
                    ? summaryQuery.OrderByDescending(s => s.TotalBookingAmount)
                    : summaryQuery.OrderBy(s => s.TotalBookingAmount),
                "totalbookedservices" => request.SortDirection == "desc"
                    ? summaryQuery.OrderByDescending(s => s.TotalBookedServices)
                    : summaryQuery.OrderBy(s => s.TotalBookedServices),
                _ => summaryQuery.OrderBy(s => s.CustomerName),
            };

            List<CustomerBookingSummaryDto> items = await summaryQuery
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync(cancellationToken);

            return new PagedResult<CustomerBookingSummaryDto>
            {
                Items = items,
                TotalCount = totalCount,
            };
        }

        public async Task<
            PagedResult<CustomerBookingDetailDto>
        > GetBookingDetailsByCustomerAndPaymentAsync(
            int customerId,
            string paymentMethod,
            int? bookingStatus,
            string? serviceType,
            DateTime? date,
            TimeSpan? time,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        )
        {
            IQueryable<Booking> query = _context
                .Bookings.IgnoreQueryFilters().Include(b => b.Service)
                    .ThenInclude(s => s.SubCategory)
                        .ThenInclude(sc => sc.Category)
                            .ThenInclude(c => c.ServiceType)
                .Include(b => b.ServicePartner)
                .Include(b => b.Payment)
                .Where(b =>
                    b.CustomerId == customerId
                    && !b.IsDeleted
                    && (b.Payment != null ? b.Payment.PaymentMethod.ToString() : "N/A")
                        == paymentMethod
                    && (!bookingStatus.HasValue || (int)b.BookingStatus == bookingStatus.Value)
                    && (
                        string.IsNullOrWhiteSpace(serviceType)
                        || b.Service.SubCategory.Category.ServiceType.Name == serviceType
                    )
                    && (!date.HasValue || b.SlotDate.Date == date.Value.Date)
                    && (!time.HasValue || b.SlotTime == time.Value)
                );

            int totalCount = await query.CountAsync(cancellationToken);

            List<CustomerBookingDetailDto> items = await query
                .OrderByDescending(b => b.CreatedAt)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(b => new CustomerBookingDetailDto
                {
                    BookingId = b.Id,
                    ServiceName = b.Service.ServiceName,
                    ServiceType = b.Service.SubCategory.Category.ServiceType.Name,
                    SlotDate = b.SlotDate,
                    SlotTime = b.SlotTime,
                    AssignedExpert =
                        b.ServicePartner != null ? b.ServicePartner.FullName : string.Empty,
                    ExpertPhotoUrl =
                        b.ServicePartner != null ? b.ServicePartner.ProfileImageUrl : null,
                    ServicePartnerId = b.ServicePartnerId,
    
                    ContactNumber = b.ServicePartner != null ? b.ServicePartner.Mobile : string.Empty,
                    BookingStatus = b.BookingStatus.ToString(),
                    PaymentMethod = b.Payment != null ? b.Payment.PaymentMethod.ToString() : "N/A",
                    TotalAmount = b.TotalAmount,
                    CanTakeAction =
                        b.BookingStatus != BookingStatus.Completed
                        && b.BookingStatus != BookingStatus.Cancelled,
                })
                .ToListAsync(cancellationToken);

            return new PagedResult<CustomerBookingDetailDto>
            {
                Items = items,
                TotalCount = totalCount,
            };
        }

        public async Task<bool> DeleteCustomerAsync(
            int customerId,
            CancellationToken cancellationToken = default
        )
        {
            Customer? customer = await _context.Customers.FindAsync(customerId, cancellationToken);
            if (customer == null)
                return false;

            customer.IsDeleted = true;

            List<Booking> bookings = await _context
                .Bookings.Where(b => b.CustomerId == customerId && !b.IsDeleted)
                .ToListAsync(cancellationToken);

            foreach (Booking booking in bookings)
            {
                booking.IsDeleted = true;
            }
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }

        public async Task<List<AvailablePartnerDto>> GetAvailablePartnersForBookingAsync(
            int bookingId,
            CancellationToken ct = default
        )
        {
            int subCategoryId = await _context
                .Bookings.Where(b => b.Id == bookingId && !b.IsDeleted)
                .Select(b => b.Service.ServiceSubCategoryId)
                .FirstOrDefaultAsync(ct);

            if (subCategoryId == 0)
                return [];

            return await _context
                .ServicePartnerServices.Where(sps =>
                    sps.SubCategoryId == subCategoryId
                    && !sps.IsDeleted
                    && sps.ServicePartner != null
                    && sps.ServicePartner.Status == PartnerStatus.Active
                    && !sps.ServicePartner.IsDeleted
                )
                .Select(sps => new AvailablePartnerDto
                {
                    Id = sps.ServicePartnerId,
                    FullName = sps.ServicePartner!.FullName,
                    ProfileImageUrl = sps.ServicePartner.ProfileImageUrl,
                    ServiceType = sps.SubCategory!.Category.ServiceType.Name,
                })
                .Distinct()
                .ToListAsync(ct);
        }
    }
}
