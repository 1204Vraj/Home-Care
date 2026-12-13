using HomeCare.API.Data;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.Entities;
using HomeCare.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;

namespace HomeCare.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly IGenericRepository<Admin> _adminRepository;
        private readonly PasswordService _passwordService;
        private readonly IJwtService _jwtService;

        public AuthService(
            IGenericRepository<Admin> adminRepository,
            PasswordService passwordService,
            IJwtService jwtService)
        {
            _adminRepository = adminRepository;
            _passwordService = passwordService;
            _jwtService = jwtService;
        }


        public async Task<string?> LoginAsync(string email, string password)
        {

            Admin? admin = await _adminRepository.SingleOrDefaultAsync(
                a => a.Email == email && a.IsActive && !a.IsDeleted
            );

            if (admin == null)
                throw new BadRequestException(ApiMessages.InvalidCredentials);

            bool isValid = _passwordService.Verify(
                password,
                admin.PasswordHash,
                admin.PasswordSalt
            );

            if (!isValid)
                throw new BadRequestException(ApiMessages.InvalidCredentials);

            return _jwtService.GenerateToken(admin);
        }
    }
}