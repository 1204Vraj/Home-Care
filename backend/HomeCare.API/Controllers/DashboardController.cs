using HomeCare.API.Helpers.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HomeCare.API.Controllers
{
    [Route("api/dashboard")]
    [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
    public class DashboardController : BaseController
    {
        private readonly IDashboardService _service;

        public DashboardController(IDashboardService service)
        {
            _service = service;
        }

        [HttpGet("metrics")]
        public async Task<IActionResult> GetMetrics() =>
             SuccessResponse(new { metrics = await _service.GetMetricsAsync() });

        [HttpGet("top-services")]
        public async Task<IActionResult> GetTopServices(
            [FromQuery] TimeFilter filter,
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 5)
            => SuccessResponse(await _service.GetTopServicesAsync(filter, pageNumber, pageSize));

        [HttpGet("revenue")]
        public async Task<IActionResult> GetRevenue([FromQuery] TimeFilter filter) =>
            SuccessResponse(await _service.GetRevenueAsync(filter));

        [HttpGet("top-cities")]
        public async Task<IActionResult> GetTopCities([FromQuery] TimeFilter filter) =>
            SuccessResponse(await _service.GetTopCitiesAsync(filter));

        [HttpGet("top-partners")]
        public async Task<IActionResult> GetTopPartners(CancellationToken cancellationToken)
        {
            List<TopPartnerDto> result = await _service.GetTopPartnersAsync(cancellationToken);
            return SuccessResponse(result);
        }
    }
}
