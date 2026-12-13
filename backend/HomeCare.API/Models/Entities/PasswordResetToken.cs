namespace HomeCare.API.Models.Entities
{
    public class PasswordResetToken
    {
        public int Id { get; set; }

        public int AdminId { get; set; }

        public required string TokenHash { get; set; } = string.Empty;

        public DateTime ExpiryTime { get; set; }

        public bool IsUsed { get; set; }

        public DateTime CreatedAt { get; set; }

        public Admin Admin { get; set; } = null!;
    }
}
