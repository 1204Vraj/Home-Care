public class MetricCardDto
{
    public string Title { get; set; } = "";
    public string Value { get; set; } = "";
    public double PercentageChange { get; set; }
    public bool IsPositive { get; set; }

     public string PercentageLabel => $"{(IsPositive ? "+" : "-")}{Math.Abs(PercentageChange)}%";
}