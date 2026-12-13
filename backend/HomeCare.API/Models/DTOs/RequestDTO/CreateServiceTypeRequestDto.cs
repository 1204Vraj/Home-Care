using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.DTOs.ServiceType
{
    public class CreateServiceTypeRequest
    {
        [Required(ErrorMessage = "Service Type Name is required.")]
        [MaxLength(100, ErrorMessage = "Service Type Name cannot exceed 100 characters.")]
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Optional image file. Only jpg, jpeg, png, svg allowed. Max 2 MB.
        /// </summary>
        public IFormFile? Image { get; set; }
    }

    
}