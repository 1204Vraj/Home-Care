public static class DateFilterHelper
{
    public static (DateTime start, DateTime end) GetDateRange(TimeFilter filter)
    {
        DateTime now = DateTime.UtcNow;
        DateTime startOfWeek = now.AddDays(-(int)now.DayOfWeek).Date;
        DateTime endOfWeekExclusive = startOfWeek.AddDays(7);

        DateTime startOfMonth = new DateTime(now.Year, now.Month, 1);
        DateTime endOfMonthExclusive = startOfMonth.AddMonths(1);

        DateTime startOfYear = new DateTime(now.Year, 1, 1);
        DateTime endOfYearExclusive = startOfYear.AddYears(1);
        
        return filter switch
        {
            TimeFilter.Week => (startOfWeek, endOfWeekExclusive),
            TimeFilter.Month => (startOfMonth, endOfMonthExclusive),
            TimeFilter.Year => (startOfYear, endOfYearExclusive),
            _ => throw new Exception(),
        };
    }
}
