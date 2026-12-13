using HomeCare.API.Models.Entities;

namespace HomeCare.API.Data.Repositories.Interfaces
{
    public interface IPasswordResetRepository
    {
        Task<PasswordResetToken?> GetActiveTokenByAdminIdAsync(int adminId);
        Task<PasswordResetToken?> GetByTokenHashAsync(string tokenHash);
        Task AddAsync(PasswordResetToken token);
        void Update(PasswordResetToken token);
    }
}