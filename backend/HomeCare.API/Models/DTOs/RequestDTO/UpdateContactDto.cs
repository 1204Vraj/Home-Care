

using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class UpdateContactDto
{
    [Phone]
        [StringLength(10, MinimumLength = 10, ErrorMessage = "Mobile number must be exactly 10 digits")]
        public string? Mobile { get; set; }

        [EmailAddress(ErrorMessage = "Invalid email address")]
        [StringLength(255)]
        public string? Email { get; set; }

        [StringLength(100, ErrorMessage = "Address cannot exceed 100 characters")]
        public string? Address { get; set; }
}
}