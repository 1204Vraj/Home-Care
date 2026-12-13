using System.Linq.Expressions;
using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Helpers.Extensions;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class AdminCustomerService(
        ICustomerRepository customerRepository,
        IBookingRepository bookingRepository,
        IServicePartnerRepository servicePartnerRepository
    ) : IAdminCustomerService
    {
        private readonly ICustomerRepository _customerRepository = customerRepository;
        private readonly IBookingRepository _bookingRepository = bookingRepository;
        private readonly IServicePartnerRepository _servicePartnerRepository =
            servicePartnerRepository;

        private static readonly HashSet<string> _validSortColumns = new(
            StringComparer.OrdinalIgnoreCase
        )
        {
            "Id",
            "Name",
            "Email",
            "ContactNumber",
        };

        public async Task<PagedResult<CustomerListDto>> GetCustomers(GetCustomersRequest request)
        {
            if (request.PageNumber < 1)
                request.PageNumber = 1;
            if (request.PageSize < 1)
                request.PageSize = 10;

            string requestedSort = request.SortBy?.ToPascalCase() ?? "Id";
            request.SortBy = _validSortColumns.Contains(requestedSort) ? requestedSort : "Id";

            Expression<Func<Customer, bool>> predicate = x => true;

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                string search = request.Search.ToLower();
                predicate = predicate.And(x =>
                    (x.Name != null && x.Name.ToLower().Contains(search))
                    || x.Email.ToLower().Contains(search)
                    || (x.ContactNumber != null && x.ContactNumber.Contains(search))
                );
            }

            if (!string.IsNullOrWhiteSpace(request.Status))
            {
                bool isActive = request.Status == CustomerConstants.Status.Active;
                predicate = predicate.And(x => x.IsActive == isActive);
            }

            if (request.MinBookings.HasValue || request.MaxBookings.HasValue)
            {
                if (request.MinBookings.HasValue)
                {
                    List<int> minIds = await _bookingRepository.GetCustomerIdsByMinBookingsAsync(
                        request.MinBookings.Value
                    );
                    predicate = predicate.And(x => minIds.Contains(x.Id));
                }

                if (request.MaxBookings.HasValue)
                {
                    List<int> maxIds = await _bookingRepository.GetCustomerIdsByMaxBookingsAsync(
                        request.MaxBookings.Value
                    );
                    predicate = predicate.And(x => maxIds.Contains(x.Id));
                }
            }

            PagedResult<CustomerListDto> pagedResult = await _customerRepository.GetPagedAsync(
                predicate: predicate,
                selector: x => new CustomerListDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    Email = x.Email,
                    ContactNumber = x.ContactNumber,
                    Status = x.IsActive
                        ? CustomerConstants.Status.Active
                        : CustomerConstants.Status.Blocked,
                },
                pageRequest: request
            );

            List<int> customerIds = pagedResult.Items.Select(x => x.Id).ToList();

            Dictionary<int, (int Total, int Pending)> bookingCounts =
                await _bookingRepository.GetBookingCountsByCustomerIdsAsync(customerIds);

            foreach (CustomerListDto customer in pagedResult.Items)
            {
                if (bookingCounts.TryGetValue(customer.Id, out (int Total, int Pending) counts))
                {
                    customer.TotalBookings = counts.Total;
                    customer.PendingBookings = counts.Pending;
                }
                else
                {
                    customer.TotalBookings = 0;
                    customer.PendingBookings = 0;
                }
            }

            return pagedResult;
        }

        public async Task AddCustomer(AddCustomerRequest request)
        {
            bool emailExists = await _customerRepository.ExistsAsync(x => x.Email == request.Email);

            if (emailExists)
                throw new BadRequestException(ApiMessages.EmailAlreadyInUse);

            if (!string.IsNullOrWhiteSpace(request.ContactNumber))
            {
                bool mobileExists = await _customerRepository.ExistsAsync(x =>
                    x.ContactNumber == request.ContactNumber
                );

                if (mobileExists)
                    throw new BadRequestException(ApiMessages.MobileAlreadyInUse);
            }

            Customer customer = new Customer
            {
                Name = request.Name,
                Email = request.Email,
                ContactNumber = request.ContactNumber,
                CreatedAt = DateTime.UtcNow,
                IsEmailVerified = false,
                IsDeleted = false,
                IsActive = true,
            };

            await _customerRepository.AddAsync(customer);
            await _customerRepository.SaveChangesAsync();
        }

        public async Task BlockCustomer(int customerId, bool isActive)
        {
            Customer? customer = await _customerRepository.FirstOrDefaultAsync(x =>
                x.Id == customerId
            );

            if (customer == null)
                throw new NotFoundException(ApiMessages.CustomerNotFound);

            customer.IsActive = isActive;

            _customerRepository.Update(customer);
            await _customerRepository.SaveChangesAsync();
        }

        public async Task DeleteCustomer(int customerId)
        {
            Customer? customer = await _customerRepository.FirstOrDefaultAsync(x =>
                x.Id == customerId
            );

            if (customer == null)
                throw new NotFoundException(ApiMessages.CustomerNotFound);

            customer.IsDeleted = true;

            _customerRepository.Update(customer);
            await _customerRepository.SaveChangesAsync();
        }

        public async Task<AdminCustomerDetailResponseDto> GetCustomerDetailAsync(int customerId)
        {
            Customer? customer = await _customerRepository.FirstOrDefaultAsync(x =>
                x.Id == customerId && !x.IsDeleted
            );

            if (customer == null)
                throw new NotFoundException(ApiMessages.CustomerNotFound);

            Dictionary<int, (int Total, int Pending)> bookingCounts =
                await _bookingRepository.GetBookingCountsByCustomerIdsAsync(
                    new List<int> { customerId }
                );

            bookingCounts.TryGetValue(customerId, out (int Total, int Pending) counts);

            return new AdminCustomerDetailResponseDto
            {
                Id = customer.Id,
                Name = customer.Name,
                Email = customer.Email,
                ContactNumber = customer.ContactNumber,
                Status = customer.IsActive
                    ? CustomerConstants.Status.Active
                    : CustomerConstants.Status.Blocked,
                CreatedAt = customer.CreatedAt,
                TotalBookings = counts.Total,
                PendingBookings = counts.Pending,
            };
        }

        public async Task<PagedResult<AdminBookingGridItemResponseDto>> GetCustomerBookingsAsync(
            int customerId,
            AdminBookingFilterRequestDto filter
        )
        {
            Customer? customer = await _customerRepository.FirstOrDefaultAsync(x =>
                x.Id == customerId && !x.IsDeleted
            );

            if (customer == null)
                throw new NotFoundException(ApiMessages.CustomerNotFound);

            return await _bookingRepository.GetCustomerBookingsPagedAsync(customerId, filter);
        }

        public async Task<List<string>> GetCustomerServiceTypesAsync(int customerId)
        {
            Customer? customer = await _customerRepository.FirstOrDefaultAsync(x =>
                x.Id == customerId && !x.IsDeleted
            );

            if (customer == null)
                throw new NotFoundException(ApiMessages.CustomerNotFound);

            return await _bookingRepository.GetDistinctServiceTypesByCustomerAsync(customerId);
        }

        public async Task<PagedResult<AvailableExpertResponseDto>> GetAvailableExpertsAsync(
            int serviceId,
            int pageNumber,
            int pageSize
        )
        {
            return await _servicePartnerRepository.GetAvailableExpertsAsync(
                serviceId,
                pageNumber,
                pageSize
            );
        }

        public async Task AssignOrChangeExpertAsync(int bookingId, int expertId)
        {
            Booking? booking = await _bookingRepository.FirstOrDefaultAsync(x =>
                x.Id == bookingId && !x.IsDeleted
            );

            if (booking == null)
                throw new NotFoundException(ApiMessages.BookingNotFound);

            bool partnerExists = await _servicePartnerRepository.ExistsAsync(x =>
                x.Id == expertId && !x.IsDeleted && x.Status == PartnerStatus.Active
            );

            if (!partnerExists)
                throw new NotFoundException(ApiMessages.ExpertNotFound);

            booking.ServicePartnerId = expertId;
            booking.UpdatedAt = DateTime.UtcNow;

            _bookingRepository.Update(booking);
            await _bookingRepository.SaveChangesAsync();
        }

        public async Task CompleteBookingAsync(int bookingId)
        {
            Booking? booking = await _bookingRepository.FirstOrDefaultAsync(x =>
                x.Id == bookingId && !x.IsDeleted
            );

            if (booking == null)
                throw new NotFoundException(ApiMessages.BookingNotFound);

            booking.BookingStatus = BookingStatus.Completed;
            booking.UpdatedAt = DateTime.UtcNow;
            _bookingRepository.Update(booking);

            Payment? payment = await _bookingRepository.GetPaymentByBookingIdAsync(bookingId);

            if (payment != null && payment.PaymentStatus != PaymentStatus.Paid)
            {
                payment.PaymentStatus = PaymentStatus.Paid;
            }

            if (payment != null && payment.PaidAt == null)
            {
                payment.PaidAt = DateTime.UtcNow;
            }

            await _bookingRepository.SaveChangesAsync();
        }

        public async Task CancelBookingAsync(int bookingId, string reason)
        {
            Booking? booking = await _bookingRepository.FirstOrDefaultAsync(x =>
                x.Id == bookingId && !x.IsDeleted
            );

            if (booking == null)
                throw new NotFoundException(ApiMessages.BookingNotFound);

            booking.BookingStatus = BookingStatus.Cancelled;
            booking.UpdatedAt = DateTime.UtcNow;

            _bookingRepository.Update(booking);
            await _bookingRepository.SaveChangesAsync();
        }

        public async Task DeleteBookingAsync(int bookingId)
        {
            Booking? booking = await _bookingRepository.FirstOrDefaultAsync(x =>
                x.Id == bookingId && !x.IsDeleted
            );

            if (booking == null)
                throw new NotFoundException(ApiMessages.BookingNotFound);

            booking.IsDeleted = true;
            booking.BookingStatus = BookingStatus.Cancelled;
            booking.UpdatedAt = DateTime.UtcNow;

            _bookingRepository.Update(booking);
            await _bookingRepository.SaveChangesAsync();
        }
    }
}
