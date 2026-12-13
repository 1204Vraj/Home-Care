namespace HomeCare.API.Services.Interfaces
{
    public interface IEmailService
    {
        Task SendAsync(string to, string subject, string body);
        Task SendRawAsync(string to, string subject, string html);
    }
}
