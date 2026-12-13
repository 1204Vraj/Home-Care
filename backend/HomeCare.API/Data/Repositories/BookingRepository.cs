using HomeCare.API.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Response;

using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class BookingRepository(AppDbContext context)
        : GenericRepository<Booking>(context),
            IBookingRepository
    {
        private readonly AppDbContext _context =
            context ?? throw new ArgumentNullException(nameof(context));

        public async Task<Booking?> GetByIdWithDetailsAsync(int bookingId)
        {
            return await _context
                .Bookings.Include(b => b.Service)
                    .ThenInclude(s => s.SubCategory)
                        .ThenInclude(sc => sc.Category)
                            .ThenInclude(c => c.ServiceType)
                .Include(b => b.Payment)
                .Include(b => b.ServicePartner)
                .FirstOrDefaultAsync(b => b.Id == bookingId && !b.IsDeleted);
        }

        public async Task<List<PopularServiceResponseDto>> GetPopularServicesAsync(
            int topN,
            string baseUrl,
            CancellationToken cancellationToken = default
        )
        {
            return await _context.Services
                .Where(s => !s.IsDeleted && s.IsActive)
                .Select(s => new
                {
                    Service = s,
                    BookingCount = _context.Bookings.Count(b => b.ServiceId == s.Id && !b.IsDeleted)
                })
                .OrderByDescending(x => x.BookingCount)
                .ThenBy(x => x.Service.Id)
                .Take(topN)
                .Select(x => new PopularServiceResponseDto
                {
                    ServiceId = x.Service.Id,
                    ServiceName = x.Service.ServiceName,
                    Price = x.Service.Price,
                    BookingCount = x.BookingCount,
                    ImageUrl = x.Service.ServiceImages
                        .OrderBy(i => i.SortOrder)
                        .Select(i => $"{baseUrl}/{i.ImageUrl}")
                        .FirstOrDefault()
                })
                .ToListAsync(cancellationToken);
        }

        public async Task<List<int>> GetCustomerIdsByMinBookingsAsync(int minBookings)
        {
            return await _context
                .Bookings.Where(b => !b.IsDeleted)
                .GroupBy(b => b.CustomerId)
                .Where(g => g.Count() >= minBookings)
                .Select(g => g.Key)
                .ToListAsync();
        }

        public async Task<List<int>> GetCustomerIdsByMaxBookingsAsync(int maxBookings)
        {
            return await _context
                .Bookings.Where(b => !b.IsDeleted)
                .GroupBy(b => b.CustomerId)
                .Where(g => g.Count() <= maxBookings)
                .Select(g => g.Key)
                .ToListAsync();
        }

        public async Task<
            Dictionary<int, (int Total, int Pending)>
        > GetBookingCountsByCustomerIdsAsync(
            List<int> customerIds,
            CancellationToken cancellationToken = default
        )
        {
            return await _context
                .Bookings.Where(b => customerIds.Contains(b.CustomerId))
                .GroupBy(b => b.CustomerId)
                .Select(g => new
                {
                    CustomerId = g.Key,
                    Total = g.Count(),
                    Pending = g.Count(b => b.BookingStatus == BookingStatus.Confirmed),
                })
                .ToDictionaryAsync(x => x.CustomerId, x => (x.Total, x.Pending), cancellationToken);
        }

        public async Task<int> GetBookingCountByServiceTypeAsync(
            int serviceTypeId,
            CancellationToken cancellationToken = default
        )
        {
            return await _context
                .Bookings.Where(b =>
                    b.Service.SubCategory.Category.ServiceTypeId == serviceTypeId && !b.IsDeleted
                )
                .CountAsync(cancellationToken);
        }

        public async Task<
            Dictionary<int, (int Total, int Pending)>
        > GetBookingCountsByCustomerIdsAsync(List<int> customerIds)
        {
            return await _context
                .Bookings.Where(b => customerIds.Contains(b.CustomerId))
                .GroupBy(b => b.CustomerId)
                .Select(g => new
                {
                    CustomerId = g.Key,
                    Total = g.Count(b => !b.IsDeleted),
                    Pending = g.Count(b =>
                        b.BookingStatus == BookingStatus.Confirmed && !b.IsDeleted
                    ),
                })
                .ToDictionaryAsync(x => x.CustomerId, x => (x.Total, x.Pending));
        }

        public async Task<Dictionary<int, int>> GetCompletedJobCountsByPartnerIdsAsync(
            List<int> partnerIds
        )
        {
            return await _context
                .Bookings.Where(b =>
                    b.ServicePartnerId.HasValue
                    && partnerIds.Contains(b.ServicePartnerId.Value)
                    && b.BookingStatus == BookingStatus.Completed
                )
                .GroupBy(b => b.ServicePartnerId!.Value)
                .Select(g => new { PartnerId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.PartnerId, x => x.Count);
        }

        private IQueryable<int> GetBusyPartnerIdsQuery(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            return _context
                .Bookings.Where(b =>
                    b.ServiceId == serviceId
                    && b.SlotDate.Date == slotDate.Date
                    && b.SlotTime == slotTime
                    && b.BookingStatus != BookingStatus.Cancelled
                    && !b.IsDeleted
                )
                .Select(b => b.ServicePartnerId!.Value);
        }

        public async Task<bool> HasAvailablePartnerAsync(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            IQueryable<int> busyPartnerIds = GetBusyPartnerIdsQuery(serviceId, slotDate, slotTime);

            return await _context
                .ServicePartnerServices.Where(sps =>
                    !sps.IsDeleted
                    && sps.ServicePartner != null
                    && sps.ServicePartner.Status == PartnerStatus.Active
                    && !sps.ServicePartner.IsDeleted
                    && sps.SubCategory != null
                    && sps.SubCategory.Services.Any(s => s.Id == serviceId && !s.IsDeleted)
                    && !busyPartnerIds.Contains(sps.ServicePartnerId)
                )
                .AnyAsync();
        }

        public async Task<int?> GetAvailablePartnerIdAsync(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            IQueryable<int> busyPartnerIds = GetBusyPartnerIdsQuery(serviceId, slotDate, slotTime);
            DateTime now = DateTime.UtcNow;
            IQueryable<int> busyByReservation = _context
                .SlotReservations.Where(r =>
                    r.ServiceId == serviceId
                    && r.SlotDate.Date == slotDate.Date
                    && r.SlotTime == slotTime
                    && r.ExpiresAt > now
                    && !r.IsDeleted
                )
                .Select(r => r.ServicePartnerId);

            return await _context
                .ServicePartnerServices.Where(sps =>
                    !sps.IsDeleted
                    && sps.ServicePartner != null
                    && sps.ServicePartner.Status == PartnerStatus.Active
                    && !sps.ServicePartner.IsDeleted
                    && sps.SubCategory != null
                    && sps.SubCategory.Services.Any(s => s.Id == serviceId && !s.IsDeleted)
                    && !busyPartnerIds.Contains(sps.ServicePartnerId)
                    && !busyByReservation.Contains(sps.ServicePartnerId)
                )
                .Select(sps => (int?)sps.ServicePartnerId)
                .FirstOrDefaultAsync();
        }

        public async Task<PagedResult<OfferResponseDto>> GetActiveOffersPagedAsync(
            int? customerId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        )
        {
            IQueryable<int> usedOfferIds = customerId.HasValue
                ? _context
                    .CustomerOfferUsages.Where(u => u.CustomerId == customerId.Value)
                    .Select(u => u.OfferId)
                : Enumerable.Empty<int>().AsQueryable();

            IQueryable<Offer> query = _context.Offers.Where(o => o.IsActive && !o.IsDeleted);

            int totalCount = await query.CountAsync(cancellationToken);

            List<OfferResponseDto> items = await query
                .OrderBy(o => o.Id)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new OfferResponseDto
                {
                    Id = o.Id,
                    Code = o.Code,
                    CodeDescription = o.CodeDescription,
                    DiscountPercent = o.DiscountPercent,
                    AppliedCount = o.AppliedCount,
                    IsActive = o.IsActive,

                    IsAlreadyUsed = usedOfferIds.Contains(o.Id),
                    UnavailableReason = usedOfferIds.Contains(o.Id)
                        ? BookingConstants.AlreadyUsedMessage
                        : null,
                })
                .ToListAsync(cancellationToken);

            return new PagedResult<OfferResponseDto> { Items = items, TotalCount = totalCount };
        }

        public async Task<bool> HasCustomerUsedOfferAsync(int? customerId, int offerId)
        {
            if (customerId is null)
                return false;
            return await _context.CustomerOfferUsages.AnyAsync(u =>
                u.CustomerId == customerId && u.OfferId == offerId
            );
        }

        public async Task RecordOfferUsageAsync(int customerId, int offerId, int bookingId)
        {
            CustomerOfferUsage usage = new CustomerOfferUsage
            {
                CustomerId = customerId,
                OfferId = offerId,
                BookingId = bookingId,
                UsedAt = DateTime.UtcNow,
            };

            await _context.CustomerOfferUsages.AddAsync(usage);
        }

        public async Task<
            List<(DateTime Date, TimeSpan Time, int DurationMinutes)>
        > GetBookedSlotKeysAsync(int serviceId, DateTime fromDate, DateTime toDate)
        {
            DateTime now = DateTime.UtcNow;

            List<(DateTime, TimeSpan, int)> booked = await _context
                .Bookings.Where(b =>
                    b.ServiceId == serviceId
                    && b.SlotDate >= fromDate
                    && b.SlotDate <= toDate
                    && b.BookingStatus != BookingStatus.Cancelled
                    && !b.IsDeleted
                )
                .Select(b => new
                {
                    b.SlotDate,
                    b.SlotTime,
                    DurationMinutes = b.Service.DurationMinutes,
                })
                .ToListAsync()
                .ContinueWith(t =>
                    t.Result.Select(b => (b.SlotDate.Date, b.SlotTime, b.DurationMinutes)).ToList()
                );

            List<(DateTime, TimeSpan, int)> reserved = await _context
                .SlotReservations.Where(r =>
                    r.ServiceId == serviceId
                    && r.SlotDate >= fromDate
                    && r.SlotDate <= toDate
                    && r.ExpiresAt > now
                    && !r.IsDeleted
                )
                .Select(r => new
                {
                    r.SlotDate,
                    r.SlotTime,
                    DurationMinutes = r.Service.DurationMinutes,
                })
                .ToListAsync()
                .ContinueWith(t =>
                    t.Result.Select(r => (r.SlotDate.Date, r.SlotTime, r.DurationMinutes)).ToList()
                );

            booked.AddRange(reserved);
            return booked;
        }

        public async Task<int> GetActivePartnerCountForServiceAsync(int serviceId)
        {
            return await _context
                .ServicePartnerServices.Where(sps =>
                    !sps.IsDeleted
                    && sps.ServicePartner != null
                    && sps.ServicePartner.Status == PartnerStatus.Active
                    && !sps.ServicePartner.IsDeleted
                    && sps.SubCategory != null
                    && sps.SubCategory.Services.Any(s => s.Id == serviceId && !s.IsDeleted)
                )
                .Select(sps => sps.ServicePartnerId)
                .Distinct()
                .CountAsync();
        }

        public async Task<int> GetActiveReservationCountAsync(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            DateTime now = DateTime.UtcNow;
            return await _context.SlotReservations.CountAsync(r =>
                r.ServiceId == serviceId
                && r.SlotDate.Date == slotDate.Date
                && r.SlotTime == slotTime
                && r.ExpiresAt > now
                && !r.IsDeleted
            );
        }

        public async Task<SlotReservation?> GetActiveReservationAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            DateTime now = DateTime.UtcNow;
            return await _context.SlotReservations.FirstOrDefaultAsync(r =>
                r.ServiceId == serviceId
                && r.CustomerId == customerId
                && r.SlotDate.Date == slotDate.Date
                && r.SlotTime == slotTime
                && r.ExpiresAt > now
                && !r.IsDeleted
            );
        }

        public async Task<SlotReservation> ReserveSlotAsync(
            int serviceId,
            int customerId,
            int servicePartnerId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            SlotReservation reservation = new SlotReservation
            {
                ServiceId = serviceId,
                CustomerId = customerId,
                ServicePartnerId = servicePartnerId,
                SlotDate = slotDate.Date,
                SlotTime = slotTime,
                ExpiresAt = DateTime.UtcNow.AddMinutes(SlotConstants.ReservationHoldMinutes),
            };

            await _context.SlotReservations.AddAsync(reservation);
            return reservation;
        }

        public async Task<bool> ReleaseReservationAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            SlotReservation? reservation = await _context.SlotReservations.FirstOrDefaultAsync(r =>
                r.ServiceId == serviceId
                && r.CustomerId == customerId
                && r.SlotDate.Date == slotDate.Date
                && r.SlotTime == slotTime
                && !r.IsDeleted
            );

            if (reservation == null)
                return false;

            _context.SlotReservations.Remove(reservation);
            return true;
        }

        public async Task DeleteReservationIfExistsAsync(
            int serviceId,
            int customerId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            SlotReservation? reservation = await _context.SlotReservations.FirstOrDefaultAsync(r =>
                r.ServiceId == serviceId
                && r.CustomerId == customerId
                && r.SlotDate.Date == slotDate.Date
                && r.SlotTime == slotTime
                && !r.IsDeleted
            );

            if (reservation != null)
                _context.SlotReservations.Remove(reservation);
        }

        public async Task<int> DeleteExpiredReservationsAsync()
        {
            DateTime now = DateTime.UtcNow;
            List<SlotReservation> expired = await _context
                .SlotReservations.Where(r => r.ExpiresAt <= now)
                .ToListAsync();

            if (expired.Count == 0)
                return 0;

            _context.SlotReservations.RemoveRange(expired);
            await _context.SaveChangesAsync();
            return expired.Count;
        }

        public async Task<int> GetBookedCountForSlotAsync(
            int serviceId,
            DateTime slotDate,
            TimeSpan slotTime
        )
        {
            return await _context.Bookings.CountAsync(b =>
                b.ServiceId == serviceId
                && b.SlotDate.Date == slotDate.Date
                && b.SlotTime == slotTime
                && b.BookingStatus != BookingStatus.Cancelled
                && !b.IsDeleted
            );
        }


        public async Task<PagedResult<AdminBookingGridItemResponseDto>> GetCustomerBookingsPagedAsync(
            int customerId, AdminBookingFilterRequestDto filter)
        {
            IQueryable<Booking> query = _context.Bookings
                .Where(b => b.CustomerId == customerId && !b.IsDeleted);

            if (!string.IsNullOrWhiteSpace(filter.ServiceType))
                query = query.Where(b =>
                    b.Service.SubCategory.Category.ServiceType.Name == filter.ServiceType);

            if (filter.Date.HasValue)
                query = query.Where(b => b.SlotDate.Date == filter.Date.Value.Date);

            if (filter.Time.HasValue)
                query = query.Where(b => b.SlotTime == filter.Time.Value);

            if (filter.FromAmount.HasValue)
                query = query.Where(b => b.TotalAmount >= filter.FromAmount.Value);

            if (filter.ToAmount.HasValue)
                query = query.Where(b => b.TotalAmount <= filter.ToAmount.Value);

            if (!string.IsNullOrWhiteSpace(filter.PaymentMethod) &&
                Enum.TryParse<PaymentMethods>(filter.PaymentMethod, ignoreCase: true, out PaymentMethods parsedPayment))
                query = query.Where(b => b.Payment != null &&
                                                 b.Payment.PaymentMethod == parsedPayment);

            if (
                !string.IsNullOrWhiteSpace(filter.Status)
                && Enum.TryParse<BookingStatus>(
                    filter.Status,
                    ignoreCase: true,
                    out BookingStatus parsedStatus
                )
            )
                query = query.Where(b => b.BookingStatus == parsedStatus);


            if (!string.IsNullOrWhiteSpace(filter.ServiceType))
                query = query.Where(b =>
                    b.Service.SubCategory.Category.ServiceType.Name == filter.ServiceType);


            int totalCount = await query.CountAsync();

            int pageNumber = filter.PageNumber < 1 ? 1 : filter.PageNumber;
            int pageSize = filter.PageSize < 1 ? 10 : filter.PageSize;

            bool descending = filter.SortDirection?.ToLower() == "desc";

            IQueryable<Booking> orderedQuery = descending
                ? query.OrderByDescending(b => b.SlotDate).ThenByDescending(b => b.SlotTime)
                : query.OrderBy(b => b.SlotDate).ThenBy(b => b.SlotTime);

            List<int> pagedIds = await orderedQuery
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(b => b.Id)
                .ToListAsync();

            List<Booking> items = await _context.Bookings
                .Where(b => pagedIds.Contains(b.Id))
                .Include(b => b.Service)
                    .ThenInclude(s => s.SubCategory)
                    .ThenInclude(sc => sc.Category)
                    .ThenInclude(c => c.ServiceType)
                .Include(b => b.ServicePartner)
                .Include(b => b.Payment)
                .AsSplitQuery()
                .ToListAsync();

            List<Booking> orderedItems = pagedIds
                .Select(id => items.FirstOrDefault(b => b.Id == id))
                .Where(b => b != null)
                .Select(b => b!)
                .ToList();

            List<AdminBookingGridItemResponseDto> dtos = orderedItems.Select(b =>
            {
                bool isExpertAssigned = b.ServicePartnerId.HasValue;
                bool canTakeAction = b.BookingStatus == BookingStatus.Pending ||
                                     b.BookingStatus == BookingStatus.Confirmed;
                string statusName = b.BookingStatus.ToString();

                string address = string.Join(
                    ", ",
                    new[]
                    {
                            b.HouseNumber,
                            b.AddressLine,
                            b.Landmark,
                            b.City,
                            b.State,
                            b.ZipCode,
                    }.Where(s => !string.IsNullOrWhiteSpace(s))
                );

                return new AdminBookingGridItemResponseDto
                {
                    Id = b.Id,
                    ServiceId = b.ServiceId,
                    ServiceName = b.Service?.ServiceName ?? string.Empty,
                    ServiceType = b.Service?.SubCategory?.Category?.ServiceType?.Name ?? string.Empty,
                    Address = address,
                    Date = b.SlotDate,
                    Time = b.SlotTime,
                    DateTime = $"{b.SlotDate:dd MMM yyyy} {TimeOnly.FromTimeSpan(b.SlotTime):h:mm tt}",
                    Amount = b.TotalAmount,
                    PaymentMethod = b.Payment?.PaymentMethod.ToString() ?? string.Empty,
                    BookingStatus = statusName,
                    Status = statusName,
                    CanTakeAction = canTakeAction,
                    IsExpertAssigned = isExpertAssigned,
                    BookingStatusValue = (int)b.BookingStatus,
                    PaymentMethodValue = b.Payment != null ? (int?)b.Payment.PaymentMethod : null,
                    AssignedExpert = b.ServicePartnerId.HasValue && b.ServicePartner != null
                        ? new AssignedExpertDto
                        {
                            Id = b.ServicePartner.Id,
                            Name = b.ServicePartner.FullName,
                            ProfileImageUrl = b.ServicePartner.ProfileImageUrl,
                            IsVerified = b.ServicePartner.Status == PartnerStatus.Active,
                            PhoneNumber = b.ServicePartner.Mobile,
                        }
                        : null,
                };
            }).ToList();

            return new PagedResult<AdminBookingGridItemResponseDto>
            {
                Items = dtos,
                TotalCount = totalCount,
            };

        }

        public async Task<List<string>> GetDistinctServiceTypesByCustomerAsync(int customerId)
        {
            return await _context
                .Bookings.Where(b => b.CustomerId == customerId && !b.IsDeleted)
                .Include(b => b.Service)
                    .ThenInclude(s => s.SubCategory)
                        .ThenInclude(sc => sc.Category)
                            .ThenInclude(c => c.ServiceType)
                .Where(b =>
                    b.Service.SubCategory != null
                    && b.Service.SubCategory.Category != null
                    && b.Service.SubCategory.Category.ServiceType != null
                )
                .Select(b => b.Service.SubCategory!.Category!.ServiceType!.Name)
                .Distinct()
                .OrderBy(name => name)
                .ToListAsync();
        }

        public async Task<Payment?> GetPaymentByBookingIdAsync(int bookingId)
        {
            return await _context.Set<Payment>().FirstOrDefaultAsync(p => p.BookingId == bookingId);
        }
    }
}
