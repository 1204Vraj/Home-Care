using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities;

public class ContactUs
{
    public int Id { get; set; }
    public required string FirstName { get; set; } = string.Empty;
    public required string LastName { get; set; } = string.Empty;
    public required string Email { get; set; } = string.Empty;
    public required string Phone { get; set; } = string.Empty;
    public required string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
