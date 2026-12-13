public class TopServiceDto
{
    public string ServiceName { get; set; } = "";
    public int Count { get; set; }
}

public class PagedTopServicesDto
{
    public List<TopServiceDto> Data { get; set; } = [];
    public int Total { get; set; }
    public bool HasMore { get; set; }
    public int TotalBookings { get; set; }
}