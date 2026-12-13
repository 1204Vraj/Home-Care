// HomeCare.API/Models/DTOs/RequestDTO/CreateBookingRequestDto.cs
using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class CreateBookingRequestDto
    {
        [Required]
        public int ServiceId { get; set; }

        [Required]
        public int AddressId { get; set; }

        /// <summary>Format: yyyy-MM-dd</summary>
        [Required]
        public DateTime SlotDate { get; set; }

        /// <summary>Format: HH:mm:ss — must match one of the static slots</summary>
        [Required]
        public TimeSpan SlotTime { get; set; }

        [Required]
        public PaymentMethods PaymentMethod { get; set; }

        /// <summary>Optional — coupon code entered by customer</summary>
        public string? CouponCode { get; set; }

        public int ReservationId {get; set;}
    }
}