using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class Customer : ActivatableEntity
    {
        public string? Name { get; set; }

        public required string Email { get; set; }

        public bool IsEmailVerified { get; set; } = false;

        [MaxLength(15)]
        [Column("customer_contact_number")]
        public string? ContactNumber { get; set; }

        public virtual ICollection<Booking> Bookings { get; set; } = new List<Booking>();

    }
}