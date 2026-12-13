using HomeCare.API.Models.Common;

namespace HomeCare.API.Models.Entities
{
    public class Admin : ActivatableEntity
    {
        public required string FirstName { get; set; }

        public required string LastName { get; set; }

        public required string Email { get; set; }

        public required string PasswordHash { get; set; }

        public required string PasswordSalt { get; set; }

        public required string Address { get; set; }

        public required string MobileNumber { get; set; }

        public string Role { get; set; } = "Admin";

        public string? ProfilePictureUrl { get; set; }
    }
}
