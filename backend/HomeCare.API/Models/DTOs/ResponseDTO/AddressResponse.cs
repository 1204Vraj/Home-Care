using HomeCare.API.Models.Enums;

public class AddressResponse
{
    public int Id { get; set; }
    public string AddressLine { get; set; } = string.Empty;
    public string? City { get; set; }
    public string? State { get; set; }
    public string? Country { get; set; }
    public string? ZipCode { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string? HouseNumber { get; set; }
    public string? Landmark { get; set; }
    public AddressLabel Label { get; set; }
    public string? SaveAs { get; set; }
}