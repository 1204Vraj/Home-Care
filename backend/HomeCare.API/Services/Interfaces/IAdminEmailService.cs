namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminEmailService
    {
        Task SendPasswordResetEmailAsync(string to, string adminName, string resetLink);
    }
}
