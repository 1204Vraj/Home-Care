using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data.Repositories
{
    public class PasswordResetRepository(AppDbContext context) : IPasswordResetRepository
    {
        private readonly AppDbContext _context = context;

        public async Task<PasswordResetToken?> GetActiveTokenByAdminIdAsync(int adminId)
        {
            return await _context
                .PasswordResetTokens.Where(t => t.AdminId == adminId && !t.IsUsed)
                .OrderByDescending(t => t.CreatedAt)
                .FirstOrDefaultAsync();
        }

        public async Task<PasswordResetToken?> GetByTokenHashAsync(string tokenHash)
        {
            return await _context
                .PasswordResetTokens.Include(t => t.Admin)
                .FirstOrDefaultAsync(t => t.TokenHash == tokenHash);
        }

        public async Task AddAsync(PasswordResetToken token)
        {
            await _context.PasswordResetTokens.AddAsync(token);
        }

        public void Update(PasswordResetToken token)
        {
            _context.PasswordResetTokens.Update(token);
        }
    }
}
