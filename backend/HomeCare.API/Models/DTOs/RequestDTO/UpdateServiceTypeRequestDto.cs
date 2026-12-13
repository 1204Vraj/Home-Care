using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.DTOs.ServiceType
{
    public class UpdateServiceTypeRequest
        {
            [Required(ErrorMessage = "Service Type Name is required.")]
            [MaxLength(100, ErrorMessage = "Service Type Name cannot exceed 100 characters.")]
            public string Name { get; set; } = string.Empty;

            /// Send a new file to replace existing image.
            /// Send nothing to keep existing image.
            /// Send RemoveImage = true to clear the image.
            public IFormFile? Image { get; set; }

            public bool RemoveImage { get; set; } = false;
        }
}