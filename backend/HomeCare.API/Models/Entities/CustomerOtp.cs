namespace HomeCare.API.Models.Entities
{
    public class CustomerOtp
    {
        public int Id { get; set; }

        public required string Email { get; set; }

        public required string Code { get; set; }

        public DateTime ExpiryAt { get; set; }

        public bool IsUsed { get; set; }

        public DateTime CreatedAt { get; set; }

        public string? RefreshTokenHash { get; set; }

        public DateTime? RefreshTokenExpiryAt { get; set; }
    }
}
