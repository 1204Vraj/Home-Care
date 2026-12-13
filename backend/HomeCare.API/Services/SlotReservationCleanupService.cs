// HomeCare.API/BackgroundServices/SlotReservationCleanupService.cs
using HomeCare.API.Data.Repositories.Interfaces;

namespace HomeCare.API.Services
{
    public class SlotReservationCleanupService(
        IServiceScopeFactory scopeFactory,
        ILogger<SlotReservationCleanupService> logger
    ) : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
        private readonly ILogger<SlotReservationCleanupService> _logger = logger;

        private static readonly TimeSpan CleanupInterval = TimeSpan.FromMinutes(2);

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await Task.Delay(CleanupInterval, stoppingToken);

                using IServiceScope scope = _scopeFactory.CreateScope();
                IBookingRepository repo =
                    scope.ServiceProvider.GetRequiredService<IBookingRepository>();

                int deleted = await repo.DeleteExpiredReservationsAsync();

                if (deleted > 0)
                    _logger.LogInformation(
                        "SlotReservationCleanup: removed {Count} expired reservations.",
                        deleted
                    );
            }
        }
    }
}
