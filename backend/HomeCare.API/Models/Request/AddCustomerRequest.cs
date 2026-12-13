using System.ComponentModel.DataAnnotations;
using HomeCare.API.Common.Constants;

namespace HomeCare.API.Models.Request
{
    public class AddCustomerRequest
    {
        [Required(ErrorMessage = ApiMessages.NameRequired)]
        [MaxLength(150, ErrorMessage = ApiMessages.NameCharLimit)]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = ApiMessages.EmailRequired)]
        [EmailAddress(ErrorMessage = ApiMessages.InvalidEmail)]
        [MaxLength(255, ErrorMessage = ApiMessages.InvalidEmail)]
        public string Email { get; set; } = string.Empty;

        [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = ApiMessages.InvalidMobile)]
        public string? ContactNumber { get; set; } = string.Empty;
    }
}