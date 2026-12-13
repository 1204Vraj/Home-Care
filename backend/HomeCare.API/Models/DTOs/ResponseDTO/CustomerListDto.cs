public class CustomerListDto
{
    public int Id { get; set; }
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? ContactNumber { get; set; }
    public int PendingBookings { get; set; }
    public int TotalBookings { get; set; }
    public string Status { get; set; } = "Active";
}