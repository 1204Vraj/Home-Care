// HomeCare.API/Models/Entities/SlotReservation.cs
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    [Table("slot_reservations")]
    public class SlotReservation : BaseEntity
    {
        [Required]
        [Column("service_id")]
        public int ServiceId { get; set; }

        [Required]
        [Column("customer_id")]
        public int CustomerId { get; set; }

        [Required]
        [Column("slot_date", TypeName = "date")]
        public DateTime SlotDate { get; set; }

        [Required]
        [Column("slot_time", TypeName = "time")]
        public TimeSpan SlotTime { get; set; }

        [Required]
        [Column("expires_at", TypeName = "timestamp with time zone")]
        public DateTime ExpiresAt { get; set; }

        // Navigation
        [ForeignKey(nameof(ServiceId))]
        public virtual Service Service { get; set; } = null!;

        [ForeignKey(nameof(CustomerId))]
        public virtual Customer Customer { get; set; } = null!;

        [Required]
        [Column("service_partner_id")]
        public int ServicePartnerId { get; set; }

        [ForeignKey(nameof(ServicePartnerId))]
        public virtual ServicePartner ServicePartner { get; set; } = null!;
    }
}
