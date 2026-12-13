using HomeCare.API.Common.Constants;
using HomeCare.API.Constants;
using HomeCare.API.Data;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.DTOs.Booking;
using HomeCare.API.Exceptions;
using HomeCare.API.Hubs;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Services
{
    public class BookingService(
        IBookingRepository bookingRepository,
        IGenericRepository<Service> serviceRepository,
        IGenericRepository<Address> addressRepository,
        IGenericRepository<Offer> offerRepository,
        IGenericRepository<Payment> paymentRepository,
        IPaymentService paymentService,
        ISlotService slotService,
        IUnitOfWork unitOfWork,
        AppDbContext context,
        IGenericRepository<Customer> _customerRepository,
        IHubContext<BookingHub> hubContext,
        IBookingNotificationService bookingNotificationService
    ) : IBookingService
    {
        private readonly IBookingRepository _bookingRepository = bookingRepository;
        private readonly IGenericRepository<Service> _serviceRepository = serviceRepository;
        private readonly IGenericRepository<Address> _addressRepository = addressRepository;
        private readonly IGenericRepository<Offer> _offerRepository = offerRepository;
        private readonly IGenericRepository<Payment> _paymentRepository = paymentRepository;
        private readonly IPaymentService _paymentService = paymentService;
        private readonly ISlotService _slotService = slotService;
        private readonly IUnitOfWork _unitOfWork = unitOfWork;

        private readonly AppDbContext _context = context;

        private readonly IHubContext<BookingHub> _hubContext = hubContext;

        private readonly IBookingNotificationService _bookingNotificationService =
            bookingNotificationService;

        public async Task<List<PopularServiceResponseDto>> GetPopularServicesAsync(
            int topN,
            string baseUrl,
            CancellationToken cancellationToken = default
        )
        {
            if (topN < 1)
                topN = 8;
            if (topN > 50)
                topN = 50;

            return await _bookingRepository.GetPopularServicesAsync(
                topN,
                baseUrl,
                cancellationToken
            );
        }

        public async Task<BookingCountByServiceTypeDto> GetBookingCountByServiceTypeAsync(
            int serviceTypeId
        )
        {
            int count = await _bookingRepository.GetBookingCountByServiceTypeAsync(serviceTypeId);

            return new BookingCountByServiceTypeDto
            {
                ServiceTypeId = serviceTypeId,
                BookingCount = count,
            };
        }

        private static readonly BookingStatus[] UpcomingStatuses =
        [
            BookingStatus.Pending,
            BookingStatus.Confirmed,
        ];

        private static readonly BookingStatus[] CompletedStatuses =
        [
            BookingStatus.Completed,
            BookingStatus.Cancelled,
        ];

        private static string GetStatusLabel(BookingStatus status) =>
            status switch
            {
                BookingStatus.Pending => "Pending",
                BookingStatus.Confirmed => "Confirmed",
                BookingStatus.Completed => "Completed",
                BookingStatus.Cancelled => "Cancelled",
                _ => "Unknown",
            };

        private static string BuildAddress(
            string? houseNumber,
            string? addressLine,
            string? landmark,
            string? city,
            string? state,
            string? country,
            string? zipCode
        )
        {
            string?[] parts = [houseNumber, addressLine, landmark, city, state, country, zipCode];
            return string.Join(", ", parts.Where(p => !string.IsNullOrWhiteSpace(p)));
        }

        public async Task<
            ApiResponse<PagedResult<MyBookingsResponseDto>>
        > GetAllBookingsByUserIdAsync(int userId, bool isCompleted, PageRequest pageRequest)
        {
            Customer? customerExists = await _customerRepository.FirstOrDefaultAsync(c =>
                c.Id == userId && !c.IsDeleted
            );

            if (customerExists is null)
                return new ApiResponse<PagedResult<MyBookingsResponseDto>>(
                    false,
                    404,
                    "User not found",
                    null
                );

            BookingStatus[] statuses = isCompleted ? CompletedStatuses : UpcomingStatuses;

            IOrderedQueryable<Booking> query = _context
                .Bookings.Include(b => b.Service)
                .Include(b => b.ServicePartner)
                    .ThenInclude(sp => sp!.ServiceType)
                .Where(b =>
                    b.CustomerId == userId && !b.IsDeleted && statuses.Contains(b.BookingStatus)
                )
                .OrderBy(b => b.SlotDate)
                .ThenBy(b => b.SlotTime);

            int totalCount = await query.CountAsync();

            if (totalCount == 0)
            {
                return new ApiResponse<PagedResult<MyBookingsResponseDto>>(
                    true,
                    200,
                    "No bookings found",
                    new PagedResult<MyBookingsResponseDto>
                    {
                        Items = new List<MyBookingsResponseDto>(),
                        TotalCount = 0,
                    }
                );
            }

            List<Booking> items = await query
                .Skip((pageRequest.PageNumber - 1) * pageRequest.PageSize)
                .Take(pageRequest.PageSize)
                .ToListAsync();

            List<MyBookingsResponseDto> dtos = items.Select(MapToDto).ToList();

            return new ApiResponse<PagedResult<MyBookingsResponseDto>>(
                true,
                200,
                "Bookings retrieved successfully",
                new PagedResult<MyBookingsResponseDto> { Items = dtos, TotalCount = totalCount }
            );
        }

        public async Task<ApiResponse<MyBookingsReceiptResponseDto>> GetReceiptByBookingIdAsync(
            int userId,
            int bookingId
        )
        {
            Booking? booking = await _context
                .Bookings.Include(b => b.Service)
                .Include(b => b.ServicePartner)
                    .ThenInclude(sp => sp!.ServiceType)
                .Include(b => b.Payment)
                .FirstOrDefaultAsync(b =>
                    b.Id == bookingId && b.CustomerId == userId && !b.IsDeleted
                );

            if (booking is null)
                return new ApiResponse<MyBookingsReceiptResponseDto>(
                    false,
                    404,
                    "Booking not found",
                    null
                );

            MyBookingsReceiptResponseDto receipt = new MyBookingsReceiptResponseDto
            {
                BookingId = booking.Id,
                ServiceName = booking.Service?.ServiceName ?? string.Empty,
                ServiceDuration = booking.Service?.DurationMinutes ?? 0,
                SlotDate = DateOnly.FromDateTime(booking.SlotDate),
                SlotTime = TimeOnly.FromTimeSpan(booking.SlotTime),
                Address = BuildAddress(
                    booking.HouseNumber,
                    booking.AddressLine,
                    booking.Landmark,
                    booking.City,
                    booking.State,
                    booking.Country,
                    booking.ZipCode
                ),

                AppliedCouponCode = booking.AppliedCouponCode,
                ServicePrice = booking.ServicePrice,
                DiscountAmount = booking.DiscountAmount,
                DiscountPercent = booking.DiscountPercent ?? 0,
                TaxAmount = booking.TaxAmount,
                TotalAmount = booking.TotalAmount,
                BookingStatus = GetStatusLabel(booking.BookingStatus),
                PaymentStatus =
                    booking.Payment?.PaymentStatus == Models.Enums.PaymentStatus.Paid
                        ? "Paid"
                        : "Pending",
                PaymentMethod =
                    booking.Payment?.PaymentMethod == Models.Enums.PaymentMethods.Card
                        ? "Card"
                        : "Cash",
                CreatedAt =
                    booking.CreatedAt.Kind == DateTimeKind.Unspecified
                        ? new DateTimeOffset(
                            DateTime.SpecifyKind(booking.CreatedAt, DateTimeKind.Utc)
                        )
                        : new DateTimeOffset(booking.CreatedAt),

                ServicePartnerName = booking.ServicePartner?.FullName,
                ServicePartnerRole = booking.ServicePartner?.ServiceType?.Name,
                ServicePartnerProfileImage = booking.ServicePartner?.ProfileImageUrl,
                ServicePartnerMobileNumber = booking.ServicePartner?.Mobile,
            };

            return new ApiResponse<MyBookingsReceiptResponseDto>(
                true,
                200,
                "Receipt retrieved successfully",
                receipt
            );
        }

        private static MyBookingsResponseDto MapToDto(Booking b) =>
            new()
            {
                Id = b.Id,
                SlotDate = DateOnly.FromDateTime(b.SlotDate),
                SlotTime = TimeOnly.FromTimeSpan(b.SlotTime),
                ServiceId = b.ServiceId,
                ServiceName = b.Service?.ServiceName ?? string.Empty,
                ServiceDuration = b.Service?.DurationMinutes ?? 0,
                ServicePrice = b.ServicePrice,
                BookingStatus = b.BookingStatus,
                BookingStatusLabel = GetStatusLabel(b.BookingStatus),
                Address = BuildAddress(
                    b.HouseNumber,
                    b.AddressLine,
                    b.Landmark,
                    b.City,
                    b.State,
                    b.Country,
                    b.ZipCode
                ),
                TotalAmount = b.TotalAmount,
                AssignedPartnerId = b.ServicePartnerId,
                ServicePartnerName = b.ServicePartner?.FullName,
                ServicePartnerRole = b.ServicePartner?.ServiceType?.Name,
                ServicePartnerProfileImage = b.ServicePartner?.ProfileImageUrl,
                ServicePartnerMobileNumber = b.ServicePartner?.Mobile,
            };

        public async Task<BookingResponseDto> CreateAsync(
            int customerId,
            CreateBookingRequestDto request
        )
        {
            if (!_slotService.IsValidSlot(request.SlotDate, request.SlotTime))
                throw new BadRequestException(ApiMessages.InvalidSlot);

            SlotReservation? reservation = await _bookingRepository.GetActiveReservationAsync(
                request.ServiceId,
                customerId,
                request.SlotDate,
                request.SlotTime
            );

            if (reservation == null || reservation.Id != request.ReservationId)
                throw new BadRequestException(ApiMessages.SlotAlreadyReserved);

            int partnerId = reservation.ServicePartnerId;

            Service service =
                await _context
                    .Services.Include(s => s.SubCategory)
                        .ThenInclude(sc => sc.Category)
                            .ThenInclude(c => c.ServiceType)
                    .FirstOrDefaultAsync(s => s.Id == request.ServiceId)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Service));

            if (!service.IsActive)
                throw new BadRequestException(ApiMessages.ServiceNotAvailable);

            Address address =
                await _addressRepository.FirstOrDefaultAsync(a =>
                    a.Id == request.AddressId && a.CustomerId == customerId
                )
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Address));

            decimal servicePrice = service.Price;
            decimal taxAmount = Math.Round(servicePrice * BookingConstants.TaxPercent / 100, 2);
            decimal discountAmount = 0;
            decimal discountPercent = 0;
            string? appliedCouponCode = null;
            int? offerId = null;

            if (!string.IsNullOrWhiteSpace(request.CouponCode))
            {
                string couponUpper = request.CouponCode.ToUpper();

                Offer offer =
                    await _offerRepository.FirstOrDefaultAsync(o =>
                        o.Code == couponUpper && o.IsActive && !o.IsDeleted
                    ) ?? throw new BadRequestException(ApiMessages.InvalidCoupon);

                bool alreadyUsed = await _bookingRepository.HasCustomerUsedOfferAsync(
                    customerId,
                    offer.Id
                );

                if (alreadyUsed)
                    throw new BadRequestException(BookingConstants.AlreadyUsedMessage);

                discountPercent = offer.DiscountPercent;
                discountAmount = CalculateDiscount(servicePrice, taxAmount, discountPercent);
                appliedCouponCode = offer.Code;
                offerId = offer.Id;

                offer.AppliedCount += 1;
                _offerRepository.Update(offer);
            }

            decimal totalAmount = servicePrice + taxAmount - discountAmount;

            Booking booking = new Booking
            {
                ServicePartnerId = partnerId,
                ServiceId = request.ServiceId,
                CustomerId = customerId,
                SlotDate = request.SlotDate.Date,
                SlotTime = request.SlotTime,
                AddressId = request.AddressId,
                AddressLine = address.AddressLine,
                HouseNumber = address.HouseNumber,
                Landmark = address.Landmark,
                City = address.City,
                State = address.State,
                Country = address.Country,
                ZipCode = address.ZipCode,
                ServicePrice = servicePrice,
                TaxAmount = taxAmount,
                OfferId = offerId,
                AppliedCouponCode = appliedCouponCode,
                DiscountPercent = discountPercent == 0 ? null : discountPercent,
                DiscountAmount = discountAmount,
                TotalAmount = totalAmount,
                BookingStatus = BookingStatus.Pending,
            };

            await using Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction transaction =
                await _context.Database.BeginTransactionAsync();

            await _bookingRepository.AddAsync(booking);
            await _unitOfWork.SaveAsync();

            await _bookingRepository.DeleteReservationIfExistsAsync(
                request.ServiceId,
                customerId,
                request.SlotDate,
                request.SlotTime
            );

            Payment payment = new Payment
            {
                BookingId = booking.Id,
                PaymentMethod = request.PaymentMethod,
                PaymentStatus = PaymentStatus.Pending,
                Amount = totalAmount,
                PaidAt = null,
            };

            await _paymentRepository.AddAsync(payment);

            if (offerId.HasValue)
                await _bookingRepository.RecordOfferUsageAsync(
                    customerId,
                    offerId.Value,
                    booking.Id
                );

            await _unitOfWork.SaveAsync();
            await transaction.CommitAsync();

            if (request.PaymentMethod == PaymentMethods.Cash)
            {
                _ = _bookingNotificationService.NotifyNewBookingAsync(
                    bookingId: booking.Id,
                    customerId: customerId,
                    paymentMethod: PaymentMethods.Cash,
                    totalAmount: totalAmount,
                    slotDate: booking.SlotDate,
                    slotTime: booking.SlotTime,
                    serviceType: service.SubCategory?.Category?.ServiceType?.Name ?? string.Empty
                );
            }

            return MapToResponse(booking, service, payment);
        }

        public async Task<CheckoutSummaryResponseDto> GetCheckoutSummaryAsync(
            int serviceId,
            string? couponCode
        )
        {
            Service service =
                await _serviceRepository.GetByIdAsync(serviceId)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Service));

            decimal servicePrice = service.Price;
            decimal taxAmount = Math.Round(servicePrice * BookingConstants.TaxPercent / 100, 2);
            decimal discountAmount = 0;
            decimal discountPercent = 0;
            string? appliedCouponCode = null;

            if (!string.IsNullOrWhiteSpace(couponCode))
            {
                string couponUpper = couponCode.ToUpper();
                Offer? offer = await _offerRepository.FirstOrDefaultAsync(o =>
                    o.Code == couponUpper && o.IsActive && !o.IsDeleted
                );

                if (offer != null)
                {
                    // Preview only — do not enforce alreadyUsed here.
                    // The one-use-per-customer rule is enforced at booking creation in CreateAsync.
                    discountPercent = offer.DiscountPercent;
                    discountAmount = CalculateDiscount(
                        servicePrice,
                        taxAmount,
                        discountPercent
                    );
                    appliedCouponCode = offer.Code;
                }
            }

            return new CheckoutSummaryResponseDto
            {
                ServiceId = service.Id,
                ServiceName = service.ServiceName,
                ServicePrice = servicePrice,
                TaxPercent = BookingConstants.TaxPercent,
                TaxAmount = taxAmount,
                DiscountAmount = discountAmount,
                DiscountPercent = discountPercent == 0 ? null : discountPercent,
                AppliedCouponCode = appliedCouponCode,
                TotalAmount = servicePrice + taxAmount - discountAmount,
            };
        }

        public async Task<PagedResult<OfferResponseDto>> GetActiveOffersPagedAsync(
            int? customerId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default
        )
        {
            return await _bookingRepository.GetActiveOffersPagedAsync(
                customerId,
                pageNumber,
                pageSize,
                cancellationToken
            );
        }

        public async Task<ApplyCouponResponseDto> ApplyCouponAsync(
            int customerId,
            ApplyCouponRequestDto request
        )
        {
            Service service =
                await _serviceRepository.FirstOrDefaultAsync(s =>
                    s.Id == request.ServiceId && s.IsActive && !s.IsDeleted
                )
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Service));

            string couponUpper = request.CouponCode.ToUpper();

            Offer offer =
                await _offerRepository.FirstOrDefaultAsync(o =>
                    o.Code == couponUpper && o.IsActive && !o.IsDeleted
                ) ?? throw new BadRequestException(ApiMessages.InvalidCoupon);

            bool alreadyUsed = await _bookingRepository.HasCustomerUsedOfferAsync(
                customerId,
                offer.Id
            );
            if (alreadyUsed)
                throw new BadRequestException(BookingConstants.AlreadyUsedMessage);

            decimal taxAmount = Math.Round(service.Price * BookingConstants.TaxPercent / 100, 2);
            decimal discountAmount = CalculateDiscount(
                service.Price,
                taxAmount,
                offer.DiscountPercent
            );
            decimal totalAmount = service.Price + taxAmount - discountAmount;

            return new ApplyCouponResponseDto
            {
                CouponCode = offer.Code,
                DiscountPercent = offer.DiscountPercent,
                DiscountAmount = discountAmount,
                TotalAmount = totalAmount,
            };
        }

        public async Task<BookingResponseDto> GetByIdAsync(int customerId, int bookingId)
        {
            Booking booking =
                await _bookingRepository.GetByIdWithDetailsAsync(bookingId)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Booking));

            if (booking.CustomerId != customerId)
                throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Booking));

            return MapToResponse(booking, booking.Service, booking.Payment);
        }

        public async Task<ReserveSlotResponseDto> ReserveSlotAsync(
            int customerId,
            ReserveSlotRequestDto request
        )
        {
            if (!_slotService.IsValidSlot(request.SlotDate, request.SlotTime))
                throw new BadRequestException(ApiMessages.InvalidSlot);

            SlotReservation? existing = await _bookingRepository.GetActiveReservationAsync(
                request.ServiceId,
                customerId,
                request.SlotDate,
                request.SlotTime
            );

            if (existing != null)
            {
                existing.ExpiresAt = DateTime.UtcNow.AddMinutes(
                    SlotConstants.ReservationHoldMinutes
                );
                await _unitOfWork.SaveAsync();

                return new ReserveSlotResponseDto
                {
                    ReservationId = existing.Id,
                    ExpiresAt = existing.ExpiresAt,
                };
            }

            int? partnerId = await _bookingRepository.GetAvailablePartnerIdAsync(
                request.ServiceId,
                request.SlotDate,
                request.SlotTime
            );

            if (partnerId == null)
                throw new BadRequestException(ApiMessages.NoPartnerAvailable);

            SlotReservation reservation = await _bookingRepository.ReserveSlotAsync(
                request.ServiceId,
                customerId,
                partnerId.Value,
                request.SlotDate,
                request.SlotTime
            );
            await _unitOfWork.SaveAsync();

            return new ReserveSlotResponseDto
            {
                ReservationId = reservation.Id,
                ExpiresAt = reservation.ExpiresAt,
            };
        }

        public async Task ReleaseSlotAsync(int customerId, ReleaseSlotRequestDto request)
        {
            await _bookingRepository.ReleaseReservationAsync(
                request.ServiceId,
                customerId,
                request.SlotDate,
                request.SlotTime
            );

            await _unitOfWork.SaveAsync();
        }

        public async Task CancelAsync(int customerId, int bookingId)
        {
            Booking? booking = await _bookingRepository.GetByIdWithDetailsAsync(bookingId);

            if (booking == null || booking.CustomerId != customerId)
                throw new NotFoundException("Booking not found.");

            if (booking.IsDeleted == true)
                return;

            if (booking.BookingStatus != BookingStatus.Pending)
                throw new BadRequestException("Only pending bookings can be cancelled.");

            booking.IsDeleted = true;

            Payment? payment = await _paymentRepository.FirstOrDefaultAsync(p =>
                p.BookingId == bookingId
            );
            if (payment != null)
            {
                await _paymentService.CancelPaymentIntentIfExistsAsync(payment.GatewayRef);
                _paymentRepository.Delete(payment);
            }

            CustomerOfferUsage? offerUsage = await _context.CustomerOfferUsages.FirstOrDefaultAsync(
                u => u.BookingId == bookingId
            );

            if (offerUsage != null)
                _context.CustomerOfferUsages.Remove(offerUsage);

            await _bookingRepository.ReleaseReservationAsync(
                booking.ServiceId,
                customerId,
                booking.SlotDate,
                booking.SlotTime
            );

            await _unitOfWork.SaveAsync();
        }

        private static decimal CalculateDiscount(
            decimal servicePrice,
            decimal taxAmount,
            decimal discountPercent
        )
        {
            return Math.Round((servicePrice + taxAmount) * discountPercent / 100, 2);
        }

        private static BookingResponseDto MapToResponse(
            Booking booking,
            Service service,
            Payment? payment
        )
        {
            ServicePartner? partner = booking.ServicePartner;

            return new BookingResponseDto
            {
                Id = booking.Id,
                ServiceId = booking.ServiceId,
                ServiceName = service.ServiceName,
                DurationMinutes = service.DurationMinutes,

                SlotDate = booking.SlotDate,
                SlotTime = booking.SlotTime,
                DisplaySlot =
                    $"{booking.SlotDate:dddd, MMM dd} at {DateTime.Today.Add(booking.SlotTime):hh:mm tt}",

                AddressLine = booking.AddressLine,
                HouseNumber = booking.HouseNumber,
                Landmark = booking.Landmark,
                City = booking.City,
                State = booking.State,

                ServicePrice = booking.ServicePrice,
                TaxAmount = booking.TaxAmount,
                DiscountAmount = booking.DiscountAmount,
                TotalAmount = booking.TotalAmount,
                AppliedCouponCode = booking.AppliedCouponCode,
                DiscountPercent = booking.DiscountPercent,

                BookingStatus = booking.BookingStatus.ToString(),

                PaymentMethod = payment?.PaymentMethod.ToString() ?? string.Empty,
                PaymentStatus = payment?.PaymentStatus.ToString() ?? string.Empty,
                PaidAmount = payment?.Amount ?? 0,
                PaidAt = payment?.PaidAt,

                CreatedAt = booking.CreatedAt,

                AssignedPartnerName = partner?.FullName,
                AssignedPartnerRole = service.SubCategory?.Category?.ServiceType?.Name,
                AssignedPartnerProfileImageUrl = partner?.ProfileImageUrl,
                AssignedPartnerPhone = partner?.Mobile,
                AssignmentStatusLabel = partner != null ? "Partner Assigned" : "Assigning Partner…",
            };
        }
    }
}