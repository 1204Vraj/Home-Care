using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Enums;

public class CreateAddressRequest
{
    [Required]
    [MaxLength(200)]
    public string AddressLine { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? City { get; set; }

    [MaxLength(100)]
    public string? State { get; set; }

    [MaxLength(100)]
    public string? Country { get; set; }

    [MaxLength(20)]
    public string? ZipCode { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public string? HouseNumber { get; set; }
    public string? Landmark { get; set; }
    public AddressLabel Label { get; set; } = AddressLabel.Home;
    public string? SaveAs { get; set; }
}