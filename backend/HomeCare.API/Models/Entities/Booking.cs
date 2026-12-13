using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.Entities
{
    [Table("bookings")]
    public class Booking : BaseEntity
    {
        [Required]
        [Column("service_id")]
        public int ServiceId { get; set; }

        [Required]
        [Column("customer_id")]
        public int CustomerId { get; set; }
        public int? ServicePartnerId { get; set; }

        [Required]
        [Column("slot_date", TypeName = "date")]
        public DateTime SlotDate { get; set; }

        [Required]
        [Column("slot_time", TypeName = "time")]
        public TimeSpan SlotTime { get; set; }

        [Required]
        [Column("address_id")]
        public int AddressId { get; set; }

        [Required]
        [MaxLength(255)]
        [Column("address_line")]
        public string AddressLine { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        [Column("house_number")]
        public string HouseNumber { get; set; } = string.Empty;

        [MaxLength(200)]
        [Column("landmark")]
        public string? Landmark { get; set; }

        [MaxLength(100)]
        [Column("city")]
        public string? City { get; set; }

        [MaxLength(100)]
        [Column("state")]
        public string? State { get; set; }

        [MaxLength(100)]
        [Column("country")]
        public string? Country { get; set; }

        [MaxLength(20)]
        [Column("zip_code")]
        public string? ZipCode { get; set; }

        [Required]
        [Column("service_price", TypeName = "decimal(10,2)")]
        public decimal ServicePrice { get; set; }

        [Required]
        [Column("tax_amount", TypeName = "decimal(10,2)")]
        public decimal TaxAmount { get; set; }

        [Column("discount_amount", TypeName = "decimal(10,2)")]
        public decimal DiscountAmount { get; set; } = 0;

        [Required]
        [Column("total_amount", TypeName = "decimal(10,2)")]
        public decimal TotalAmount { get; set; }

        [Column("discount_percent", TypeName = "decimal(5,2)")]
        public decimal? DiscountPercent { get; set; }

        [MaxLength(50)]
        [Column("applied_coupon_code")]
        public string? AppliedCouponCode { get; set; }

        [Column("offer_id")]
        public int? OfferId { get; set; }

        [Column("booking_status")]
        public BookingStatus BookingStatus { get; set; } = BookingStatus.Pending;

        [ForeignKey(nameof(ServiceId))]
        public virtual Service Service { get; set; } = null!;

        [ForeignKey(nameof(CustomerId))]
        public virtual Customer Customer { get; set; } = null!;

        [ForeignKey(nameof(AddressId))]
        public virtual Address Address { get; set; } = null!;

        [ForeignKey(nameof(OfferId))]
        public virtual Offer? Offer { get; set; }

        [ForeignKey(nameof(ServicePartnerId))]
        public virtual ServicePartner? ServicePartner { get; set; }

        public virtual Payment? Payment { get; set; }

        [MaxLength(200)]
        public string? CancellationReason { get; set; }
    }
}
