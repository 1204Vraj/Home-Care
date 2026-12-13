using System.ComponentModel.DataAnnotations;

public class UpdatePhoneRequest
{
    [Required(ErrorMessage = "Phone number is required")]
    [RegularExpression(@"^[0-9]{10}$", ErrorMessage = "Enter valid 10 digit mobile number")]
    public required string ContactNumber { get; set; }
}