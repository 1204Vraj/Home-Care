using System.Security.Cryptography;
using System.Text;
using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class PasswordResetService(
        IGenericRepository<Admin> adminRepository,
        IPasswordResetRepository passwordResetRepository,
        IAdminEmailService adminEmailService,
        IUnitOfWork unitOfWork,
        IConfiguration configuration,
        PasswordService passwordService
    ) : IPasswordResetService
    {
        private readonly IGenericRepository<Admin> _adminRepository = adminRepository;
        private readonly IPasswordResetRepository _passwordResetRepository =
            passwordResetRepository;
        private readonly IAdminEmailService _emailService = adminEmailService;
        private readonly IUnitOfWork _unitOfWork = unitOfWork;
        private readonly IConfiguration _configuration = configuration;
        private readonly PasswordService _passwordService = passwordService;

        public async Task ForgotPasswordAsync(ForgotPasswordRequestDto dto)
        {
            Admin? admin = await _adminRepository.FirstOrDefaultAsync(a => a.Email == dto.Email);

            if (admin == null)
                throw new NotFoundException(ApiMessages.PasswordResetEmailNotFound);

            PasswordResetToken? existingToken =
                await _passwordResetRepository.GetActiveTokenByAdminIdAsync(admin.Id);

            if (existingToken != null)
            {
                existingToken.IsUsed = true;
                _passwordResetRepository.Update(existingToken);
                await _unitOfWork.SaveAsync();
            }

            string rawToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
            string tokenHash = ComputeHash(rawToken);

            PasswordResetToken newToken = new PasswordResetToken
            {
                AdminId = admin.Id,
                TokenHash = tokenHash,
                ExpiryTime = DateTime.UtcNow.AddMinutes(
                    SystemConstants.PasswordResetTokenExpiryMinutes
                ),
                IsUsed = false,
                CreatedAt = DateTime.UtcNow,
            };

            await _passwordResetRepository.AddAsync(newToken);
            await _unitOfWork.SaveAsync();

            string frontendBaseUrl = _configuration["AppSettings:FrontendBaseUrl"]!;
            string resetLink =
                $"{frontendBaseUrl}/{SystemConstants.PasswordResetFrontendPath}?token={Uri.EscapeDataString(rawToken)}";
            string adminName = $"{admin.FirstName} {admin.LastName}";

            await _emailService.SendPasswordResetEmailAsync(admin.Email, adminName, resetLink);
        }

        public async Task<ValidateResetTokenResponseDto> ValidateResetTokenAsync(string token)
        {
            PasswordResetToken storedToken = await GetValidTokenAsync(token);
            _ = storedToken;

            return new ValidateResetTokenResponseDto { Email = storedToken.Admin.Email };
        }

        public async Task ResetPasswordAsync(ResetPasswordRequestDto dto)
        {
            PasswordResetToken storedToken = await GetValidTokenAsync(dto.Token);
            Admin admin = storedToken.Admin;

            bool isSamePassword = _passwordService.Verify(
                dto.NewPassword,
                admin.PasswordHash,
                admin.PasswordSalt
            );
            if (isSamePassword)
                throw new BadRequestException(ApiMessages.PasswordSameAsOld);

            (string newHash, string newSalt) = _passwordService.CreateHash(dto.NewPassword);
            admin.PasswordHash = newHash;
            admin.PasswordSalt = newSalt;
            _adminRepository.Update(admin);

            storedToken.IsUsed = true;
            _passwordResetRepository.Update(storedToken);

            await _unitOfWork.SaveAsync();
        }

        private async Task<PasswordResetToken> GetValidTokenAsync(string rawToken)
        {
            string tokenHash = ComputeHash(rawToken);
            PasswordResetToken? storedToken = await _passwordResetRepository.GetByTokenHashAsync(
                tokenHash
            );

            if (storedToken == null)
                throw new BadRequestException(ApiMessages.PasswordResetLinkInvalid);

            if (storedToken.IsUsed)
                throw new BadRequestException(ApiMessages.PasswordResetLinkAlreadyUsed);

            if (storedToken.ExpiryTime < DateTime.UtcNow)
                throw new BadRequestException(ApiMessages.PasswordResetLinkExpired);

            return storedToken;
        }

        private static string ComputeHash(string input)
        {
            byte[] bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input));
            return Convert.ToHexString(bytes).ToLowerInvariant();
        }
    }
}
