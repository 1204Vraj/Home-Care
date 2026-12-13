using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.Entities
{
    [Table("payments")]
    public class Payment
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        [Required]
        [Column("booking_id")]
        public int BookingId { get; set; }

        [Column("idempotency_key")]
        [StringLength(100)]
        public string? IdempotencyKey { get; set; }

        [Column("gateway_ref")]
        [StringLength(200)]
        public string? GatewayRef { get; set; }

        [Required]
        [Column("payment_method")]
        public PaymentMethods PaymentMethod { get; set; }

        [Column("payment_status")]
        public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;

        [Required]
        [Column("amount", TypeName = "decimal(10,2)")]
        public decimal Amount { get; set; }

        [Column("paid_at", TypeName = "timestamp with time zone")]
        public DateTime? PaidAt { get; set; }

        [Column("created_at", TypeName = "timestamp with time zone")]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public DateTime CreatedAt { get; set; }

        [Column("is_deleted")]
        public bool IsDeleted { get; set; } = false;


        [ForeignKey(nameof(BookingId))]
        public virtual Booking Booking { get; set; } = null!;


    }
}
