// HomeCare.API/Models/DTOs/RequestDTO/ApplyCouponRequestDto.cs
using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class ApplyCouponRequestDto
    {
        [Required]
        public int ServiceId { get; set; }

        [Required]
        public string CouponCode { get; set; } = string.Empty;
    }
}