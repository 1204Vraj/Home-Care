using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using HomeCare.API.Models.Common;
using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.Entities
{
    public class Address : BaseEntity
    {
        [Required]
        public int CustomerId { get; set; }

        [Required]
        [MaxLength(200)]
        public string AddressLine { get; set; } = string.Empty;

        [MaxLength(100)]
        public string? City { get; set; }

        [MaxLength(100)]
        public string? State { get; set; }

        [MaxLength(100)]
        public string? Country { get; set; }

        [MaxLength(20)]
        public string? ZipCode { get; set; }
        public double? Latitude { get; set; }

        public double? Longitude { get; set; }

        [ForeignKey("CustomerId")]
        public Customer? Customer { get; set; }

        public string HouseNumber { get; set; } = string.Empty;
        public string? Landmark { get; set; }
        public AddressLabel Label { get; set; } = AddressLabel.Home;
        public string? SaveAs { get; set; }
    }
}
