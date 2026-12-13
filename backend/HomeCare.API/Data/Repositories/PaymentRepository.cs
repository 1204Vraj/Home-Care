using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class PaymentRepository(AppDbContext _context) : IPaymentRepository
    {
        public async Task<Payment?> GetByBookingIdAsync(
            int bookingId,
            CancellationToken ct = default
        ) =>
            await _context
                .Payments.Include(p => p.Booking)
                    .ThenInclude(b => b.Service)
                        .ThenInclude(s => s.SubCategory)
                            .ThenInclude(sc => sc.Category)
                                .ThenInclude(c => c.ServiceType)
                .FirstOrDefaultAsync(p => p.BookingId == bookingId, ct);

        public Task UpdateAsync(Payment payment, CancellationToken ct = default)
        {
            _context.Payments.Update(payment);
            return Task.CompletedTask;
        }

        public async Task SaveChangesAsync(CancellationToken ct = default) =>
            await _context.SaveChangesAsync(ct);
    }
}
