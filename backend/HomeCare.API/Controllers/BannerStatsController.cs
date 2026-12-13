using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Data;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BannerStatsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public BannerStatsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetStats()
        {
            var servicesCount = await _context.Services.CountAsync(s => !s.IsDeleted);
            var customersCount = await _context.Customers.CountAsync(c => !c.IsDeleted);

            var result = new
            {
                totalCustomers = customersCount,
                totalServices = servicesCount
            };

            return Ok(result);
        }
    }
}