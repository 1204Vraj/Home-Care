using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IPaymentRepository
    {
        Task<Payment?> GetByBookingIdAsync(int bookingId, CancellationToken ct = default);
        Task UpdateAsync(Payment payment, CancellationToken ct = default);
        Task SaveChangesAsync(CancellationToken ct = default);
    }
}
