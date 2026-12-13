namespace HomeCare.API.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IDashboardRepository _repo;

        public DashboardService(IDashboardRepository repo)
        {
            _repo = repo;
        }

        public Task<List<MetricCardDto>> GetMetricsAsync()
            => _repo.GetMetricsAsync();

        public Task<PagedTopServicesDto> GetTopServicesAsync(TimeFilter filter, int pageNumber, int pageSize)
            => _repo.GetTopServicesAsync(filter, pageNumber, pageSize);

        public Task<List<RevenueDto>> GetRevenueAsync(TimeFilter filter)
            => _repo.GetRevenueAsync(filter);

        public Task<List<TopCitiesDto>> GetTopCitiesAsync(TimeFilter filter) =>
            _repo.GetTopCitiesAsync(filter);

        public Task<List<TopPartnerDto>> GetTopPartnersAsync(CancellationToken ct = default) =>
            _repo.GetTopPartnersAsync(ct);
    }
}
