public interface IDashboardRepository
{
    Task<List<MetricCardDto>> GetMetricsAsync();
    Task<PagedTopServicesDto> GetTopServicesAsync(TimeFilter filter, int pageNumber, int pageSize);
    Task<List<RevenueDto>> GetRevenueAsync(TimeFilter filter);
    Task<List<TopCitiesDto>> GetTopCitiesAsync(TimeFilter filter);
    Task<List<TopPartnerDto>> GetTopPartnersAsync(CancellationToken ct = default);
}
