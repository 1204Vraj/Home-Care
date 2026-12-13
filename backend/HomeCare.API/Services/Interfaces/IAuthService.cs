namespace HomeCare.API.Services.Interfaces
{
    public interface IAuthService
    {
        Task<string?> LoginAsync(string email, string password);
    }
}