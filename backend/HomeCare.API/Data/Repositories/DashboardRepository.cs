using HomeCare.API.Data;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using Microsoft.EntityFrameworkCore;

public class DashboardRepository : IDashboardRepository
{
    private readonly AppDbContext _context;

    public DashboardRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<MetricCardDto>> GetMetricsAsync()
    {
        DateTime now = DateTime.UtcNow;
        DateTime thisWeekStart = now.AddDays(-7);
        DateTime lastWeekStart = now.AddDays(-14);
        DateTime lastWeekEnd = thisWeekStart;

        int bookingsThisWeek = _context.Bookings.Count(b =>
            b.BookingStatus != BookingStatus.Cancelled && b.CreatedAt >= thisWeekStart
        );
        int bookingsLastWeek = _context.Bookings.Count(b =>
            b.BookingStatus != BookingStatus.Cancelled
            && b.CreatedAt >= lastWeekStart
            && b.CreatedAt < lastWeekEnd
        );
        int bookingsTotal = _context.Bookings.Count(b =>
            b.BookingStatus != BookingStatus.Cancelled
        );

        int customersThisWeek = _context.Customers.Count(c =>
            c.IsActive && !c.IsDeleted && c.CreatedAt >= thisWeekStart
        );
        int customersLastWeek = _context.Customers.Count(c =>
            c.IsActive && !c.IsDeleted && c.CreatedAt >= lastWeekStart && c.CreatedAt < lastWeekEnd
        );
        int customersTotal = _context.Customers.Count(c => c.IsActive && !c.IsDeleted);

        int partnersThisWeek = _context.ServicePartners.Count(p =>
            p.Status == PartnerStatus.Active && !p.IsDeleted && p.CreatedAt >= thisWeekStart
        );
        int partnersLastWeek = _context.ServicePartners.Count(p =>
            p.Status == PartnerStatus.Active
            && !p.IsDeleted
            && p.CreatedAt >= lastWeekStart
            && p.CreatedAt < lastWeekEnd
        );
        int partnersTotal = _context.ServicePartners.Count(p =>
            p.Status == PartnerStatus.Active && !p.IsDeleted
        );

        decimal revenueThisWeek = _context
            .Payments.Where(p =>
                p.PaymentStatus == PaymentStatus.Paid && p.CreatedAt >= thisWeekStart
            )
            .Sum(p => p.Amount);

        decimal revenueLastWeek = _context
            .Payments.Where(p =>
                p.PaymentStatus == PaymentStatus.Paid
                && p.CreatedAt >= lastWeekStart
                && p.CreatedAt < lastWeekEnd
            )
            .Sum(p => p.Amount);

        decimal revenueTotal = _context
            .Payments.Where(p => p.PaymentStatus == PaymentStatus.Paid)
            .Sum(p => p.Amount);

        return new List<MetricCardDto>
        {
            new MetricCardDto
            {
                Title = "Total Services Booked",
                Value = FormatValue(bookingsTotal),
                PercentageChange = CalculatePercentageChange(bookingsThisWeek, bookingsLastWeek),
                IsPositive = bookingsThisWeek >= bookingsLastWeek,
            },
            new MetricCardDto
            {
                Title = "Active Users",
                Value = FormatValue(customersTotal),
                PercentageChange = CalculatePercentageChange(customersThisWeek, customersLastWeek),
                IsPositive = customersThisWeek >= customersLastWeek,
            },
            new MetricCardDto
            {
                Title = "Active Service Partners",
                Value = FormatValue(partnersTotal),
                PercentageChange = CalculatePercentageChange(partnersThisWeek, partnersLastWeek),
                IsPositive = partnersThisWeek >= partnersLastWeek,
            },
            new MetricCardDto
            {
                Title = "Total Revenue",
                Value = FormatValue((long)revenueTotal),
                PercentageChange = CalculatePercentageChange(
                    (long)revenueThisWeek,
                    (long)revenueLastWeek
                ),
                IsPositive = revenueThisWeek >= revenueLastWeek,
            },
        };
    }

    public async Task<PagedTopServicesDto> GetTopServicesAsync(
        TimeFilter filter,
        int pageNumber,
        int pageSize
    )
    {
        (DateTime start, DateTime end) = DateFilterHelper.GetDateRange(filter);

        int totalBookings = await _context
            .Bookings.Where(b =>
                b.Service != null
                && b.BookingStatus == BookingStatus.Completed
                && b.SlotDate >= start
                && b.SlotDate <= end
            )
            .CountAsync();

        IOrderedQueryable<TopServiceDto> query = _context
            .Bookings.Include(b => b.Service)
            .Where(b =>
                b.Service != null
                && b.BookingStatus == BookingStatus.Completed
                && b.SlotDate >= start
                && b.SlotDate <= end
            )
            .GroupBy(b => b.Service!.ServiceName)
            .Select(g => new TopServiceDto { ServiceName = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count);

        int total = await query.CountAsync();

        List<TopServiceDto> items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedTopServicesDto
        {
            Data = items,
            Total = total,
            HasMore = (pageNumber * pageSize) < total,
            TotalBookings = totalBookings,
        };
    }

    public async Task<List<RevenueDto>> GetRevenueAsync(TimeFilter filter)
    {
        (DateTime start, DateTime end) = DateFilterHelper.GetDateRange(filter);
        DateTime startUtc = DateTime.SpecifyKind(start, DateTimeKind.Utc);
        DateTime endUtc = DateTime.SpecifyKind(end, DateTimeKind.Utc);
        List<Payment> allPayments = await _context
            .Payments.Where(p =>
                p.PaidAt.HasValue
                && p.PaymentStatus == PaymentStatus.Paid
                && p.PaidAt.Value >= startUtc
                && p.PaidAt.Value < endUtc
            )
            .ToListAsync();

        return filter switch
        {
            TimeFilter.Week => FillWeek(allPayments, start),
            TimeFilter.Month => FillMonth(allPayments, start),
            TimeFilter.Year => FillYear(allPayments, start),
            _ => throw new Exception(),
        };
    }

    private List<RevenueDto> FillWeek(List<Payment> payments, DateTime weekStart)
    {
        return Enumerable
            .Range(0, 7)
            .Select(i =>
            {
                DateTime day = weekStart.AddDays(i);
                return new RevenueDto
                {
                    Day = day.ToString("ddd"),
                    Amount = payments
                        .Where(p => p.PaidAt!.Value.Date == day.Date)
                        .Sum(p => p.Amount),
                };
            })
            .ToList();
    }

    private List<RevenueDto> FillMonth(List<Payment> payments, DateTime monthStart)
    {
        List<RevenueDto> weeks = new List<RevenueDto>();
        int daysInMonth = DateTime.DaysInMonth(monthStart.Year, monthStart.Month);
        int weekNumber = 1;
        int day = 0;

        while (day < daysInMonth)
        {
            DateTime weekStart = monthStart.AddDays(day);
            int daysInWeek = Math.Min(7, daysInMonth - day);
            DateTime weekEnd = weekStart.AddDays(daysInWeek);

            weeks.Add(
                new RevenueDto
                {
                    Day = $"W{weekNumber}",
                    Amount = payments
                        .Where(p =>
                            p.PaidAt!.Value.Date >= weekStart.Date
                            && p.PaidAt!.Value.Date < weekEnd.Date
                        )
                        .Sum(p => p.Amount),
                }
            );

            day += daysInWeek;
            weekNumber++;
        }

        return weeks;
    }

    private List<RevenueDto> FillYear(List<Payment> payments, DateTime yearStart)
    {
        return Enumerable
            .Range(1, 12)
            .Select(month => new RevenueDto
            {
                Day = new DateTime(yearStart.Year, month, 1).ToString("MMM"),
                Amount = payments
                    .Where(p =>
                        p.PaidAt!.Value.Month == month && p.PaidAt!.Value.Year == yearStart.Year
                    )
                    .Sum(p => p.Amount),
            })
            .ToList();
    }

    public async Task<List<TopCitiesDto>> GetTopCitiesAsync(TimeFilter filter)
    {
        (DateTime start, DateTime end) = DateFilterHelper.GetDateRange(filter);

        List<string> labels =
            filter == TimeFilter.Month ? GetMonthLabels(start) : GetBucketLabels(filter);

        List<string> topCities = await _context
            .Bookings.Where(b =>
                b.City != null
                && b.BookingStatus == BookingStatus.Completed
                && b.SlotDate >= start
                && b.SlotDate <= end
            )
            .GroupBy(b => b.City!)
            .OrderByDescending(g => g.Count())
            .Take(5)
            .Select(g => g.Key)
            .ToListAsync();

        if (!topCities.Any())
            return new List<TopCitiesDto>();

        List<(string City, DateTime SlotDate)> bookings = await _context
            .Bookings.Where(b =>
                b.City != null
                && topCities.Contains(b.City!)
                && b.SlotDate >= start
                && b.SlotDate <= end
            )
            .Select(b => new { b.City, b.SlotDate })
            .AsNoTracking()
            .ToListAsync()
            .ContinueWith(t => t.Result.Select(x => (x.City!, x.SlotDate)).ToList());

        return topCities
            .Select(city =>
            {
                List<(string City, DateTime SlotDate)> cityBookings = bookings
                    .Where(b => b.City == city)
                    .ToList();

                return new TopCitiesDto
                {
                    City = city,
                    Labels = labels,
                    Data = GetBucketCounts(filter, start, cityBookings),
                };
            })
            .ToList();
    }

    public async Task<List<TopPartnerDto>> GetTopPartnersAsync(CancellationToken ct = default)
    {
        return await _context
            .Bookings.Where(b =>
                b.BookingStatus == BookingStatus.Completed
                && b.ServicePartnerId != null
                && b.ServicePartner != null
                && !b.ServicePartner.IsDeleted
                && b.ServicePartner.Status == PartnerStatus.Active
            )
            .GroupBy(b => new
            {
                b.ServicePartnerId,
                b.ServicePartner!.FullName,
                b.ServicePartner.ProfileImageUrl,
                ServiceTypeName = b.ServicePartner.ServiceType != null
                    ? b.ServicePartner.ServiceType.Name
                    : string.Empty,
            })
            .Select(g => new TopPartnerDto
            {
                Name = g.Key.FullName,
                ServiceType = g.Key.ServiceTypeName,
                Completed = g.Count(),
                Image = g.Key.ProfileImageUrl,
            })
            .OrderByDescending(x => x.Completed)
            .Take(5)
            .ToListAsync(ct);
    }

    private sealed class TopPartnerCount
    {
        public int PartnerId { get; set; }
        public int Completed { get; set; }
    }

    private static List<string> GetMonthLabels(DateTime start)
    {
        int daysInMonth = DateTime.DaysInMonth(start.Year, start.Month);
        int weekCount = (int)Math.Ceiling(daysInMonth / 7.0);
        return Enumerable.Range(1, weekCount).Select(w => $"Week {w}").ToList();
    }

    private static List<string> GetBucketLabels(TimeFilter filter)
    {
        return filter switch
        {
            TimeFilter.Week => new List<string> { "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" },
            TimeFilter.Year => new List<string>
            {
                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec",
            },
            _ => new List<string>(),
        };
    }

    private static List<int> GetBucketCounts(
        TimeFilter filter,
        DateTime start,
        List<(string City, DateTime SlotDate)> cityBookings
    )
    {
        return filter switch
        {
            TimeFilter.Week => Enumerable
                .Range(0, 7)
                .Select(i =>
                {
                    int dow = i == 6 ? 0 : i + 1;
                    return cityBookings.Count(b => (int)b.SlotDate.DayOfWeek == dow);
                })
                .ToList(),

            TimeFilter.Month => Enumerable
                .Range(0, (int)Math.Ceiling(DateTime.DaysInMonth(start.Year, start.Month) / 7.0))
                .Select(w => cityBookings.Count(b => (b.SlotDate - start).Days / 7 == w))
                .ToList(),

            TimeFilter.Year => Enumerable
                .Range(1, 12)
                .Select(m => cityBookings.Count(b => b.SlotDate.Month == m))
                .ToList(),

            _ => new List<int>(),
        };
    }

    private static string FormatValue(long value)
    {
        if (value >= 1_000_000)
            return $"{value / 1_000_000.0:0.##}M";

        if (value >= 1_000)
            return $"{value / 1_000.0:0.##}k";

        return value.ToString();
    }

    private static double CalculatePercentageChange(long current, long previous)
    {
        if (previous == 0)
            return current > 0 ? 100 : 0;

        return Math.Abs(Math.Round(((double)(current - previous) / previous) * 100, 0));
    }
}
