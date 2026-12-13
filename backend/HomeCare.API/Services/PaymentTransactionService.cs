using HomeCare.API.Common.Constants;
using HomeCare.API.Data;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using HomeCare.API.Models.Entities;

namespace HomeCare.API.Services
{
    public class PaymentTransactionService : IPaymentTransactionService
    {
        private readonly AppDbContext _context;

        public PaymentTransactionService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<PagedResult<PaymentTransactionDto>>> GetPaymentsAsync(
            PaymentsFilterDto queryParams)
        {
            // Base query: Payments → Bookings → Customers → Services 
            var rawQuery = from p in _context.Payments
                           join b in _context.Bookings on p.BookingId equals b.Id
                           join c in _context.Customers on b.CustomerId equals c.Id
                           join s in _context.Services on b.ServiceId equals s.Id
                           where !c.IsDeleted
                           select new { p, b, c, s };

            // Search 
            if (!string.IsNullOrWhiteSpace(queryParams.Search))
            {
                string search = queryParams.Search.Trim().ToLower();
                rawQuery = rawQuery.Where(x =>
                    x.c.Name != null && x.c.Name.ToLower().Contains(search) ||
                    (x.p.GatewayRef != null && x.p.GatewayRef.ToLower().Contains(search)) ||
                    x.s.ServiceName != null && x.s.ServiceName.ToLower().Contains(search)
                );
            }

            // Filters 
            if (queryParams.AmountMin.HasValue)
                rawQuery = rawQuery.Where(x => x.p.Amount >= queryParams.AmountMin.Value);

            if (queryParams.AmountMax.HasValue)
                rawQuery = rawQuery.Where(x => x.p.Amount <= queryParams.AmountMax.Value);

            if (queryParams.PaymentMethod.HasValue)
                rawQuery = rawQuery.Where(x => (int)x.p.PaymentMethod == queryParams.PaymentMethod.Value);

            //  Total count before pagination 
            int totalRecords = await rawQuery.CountAsync();

            bool descending = string.Equals(queryParams.SortDirection, "desc",
                                            StringComparison.OrdinalIgnoreCase);

            rawQuery = queryParams.SortBy?.ToLower() switch
            {
                "username" => descending
                    ? rawQuery.OrderByDescending(x => x.c.Name)
                    : rawQuery.OrderBy(x => x.c.Name),

                "amount" => descending
                    ? rawQuery.OrderByDescending(x => x.p.Amount)
                    : rawQuery.OrderBy(x => x.p.Amount),

                "paidat" => descending
                    ? rawQuery.OrderByDescending(x => x.p.PaidAt)
                    : rawQuery.OrderBy(x => x.p.PaidAt),

                "paymentmethod" => descending
                    ? rawQuery.OrderByDescending(x => x.p.PaymentMethod)
                    : rawQuery.OrderBy(x => x.p.PaymentMethod),

                _ => rawQuery.OrderByDescending(x => x.p.CreatedAt)
            };

            // Pagination & projection 
            List<PaymentTransactionDto> data = await rawQuery
                .Skip((queryParams.PageNumber - 1) * queryParams.PageSize)
                .Take(queryParams.PageSize)
                .Select(x => new PaymentTransactionDto
                {
                    PaymentId = x.p.Id,
                    UserName = x.c.Name ?? string.Empty,
                    TransactionId = x.p.GatewayRef ?? string.Empty,
                    MobileNumber = x.c.ContactNumber ?? string.Empty,
                    ServiceName = x.s.ServiceName ?? string.Empty,
                    Amount = x.p.Amount,
                    PaymentMethod = x.p.PaymentMethod == PaymentMethods.Cash ? "Cash" : "Card",
                })
                .ToListAsync();

            PagedResult<PaymentTransactionDto> result = new PagedResult<PaymentTransactionDto>
            {
                Items = data,
                TotalCount = totalRecords
            };

            return new ApiResponse<PagedResult<PaymentTransactionDto>>(true, 200, "Payments fetched successfully.", result);
        }

        public async Task<ApiResponse<PaymentDetailsPageDto>> GetPaymentDetails(int id)
        {
            PaymentDetailsQueryResult? paymentData = await _context.Payments
                .Where(p => p.Id == id && !p.Booking.Customer.IsDeleted)
                .Select(p => new PaymentDetailsQueryResult
                {
                    Payment = new PaymentDetailsPageDto
                    {
                        PaymentId = p.Id,
                        UserName = p.Booking.Customer.Name ?? string.Empty,
                        TransactionId = p.PaymentMethod == PaymentMethods.Cash ? PaymentConstants.NotApplicable : p.GatewayRef ?? string.Empty,
                        MobileNumber = p.Booking.Customer.ContactNumber ?? string.Empty,
                        ServiceName = p.Booking.Service.ServiceName ?? string.Empty,
                        ServiceId = p.Booking.Service.Id,
                        Amount = p.Amount,
                        PaymentMethod = p.PaymentMethod == PaymentMethods.Cash ? PaymentConstants.PaymentMethodCash
                        : PaymentConstants.PaymentMethodCardDisplay,
                        PaidAt = p.PaidAt,
                    },
                    CustomerId = p.Booking.CustomerId
                })
                .FirstOrDefaultAsync();

            if (paymentData == null)
                return new ApiResponse<PaymentDetailsPageDto>(false, 404, ApiMessages.PaymentNotFound, null);

            List<OtherPaymentDto> otherPayments = await _context.Payments
                .Where(p => p.Booking.CustomerId == paymentData.CustomerId && p.Id != id && !p.IsDeleted)
                .Select(p => new OtherPaymentDto
                {
                    PaymentId = p.Id,
                    TransactionId = p.PaymentMethod == PaymentMethods.Cash ? PaymentConstants.NotApplicable : p.GatewayRef ?? string.Empty,
                    ServiceName = p.Booking.Service.ServiceName ?? string.Empty,
                    Amount = p.Amount,
                    PaymentMethod = p.PaymentMethod == PaymentMethods.Cash
                    ? PaymentConstants.PaymentMethodCash
                    : PaymentConstants.PaymentMethodCardDisplay,
                })
                .ToListAsync();

            paymentData.Payment.OtherPayments = otherPayments;

            return new ApiResponse<PaymentDetailsPageDto>(true, 200, ApiMessages.PaymentFetched, paymentData.Payment);
        }
        public async Task<bool> DeletePayment(int id)
        {
            Payment? payment = await _context.Payments.FindAsync(id);

            if (payment == null) return false;

            payment.IsDeleted = true;
            await _context.SaveChangesAsync();

            return true;
        }
    }
}