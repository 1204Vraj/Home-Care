using HomeCare.API.Common.Constants;
using HomeCare.API.Data;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace HomeCare.API.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly ICustomerOtpRepository otpRepository;
        private readonly ICustomerRepository customerRepository;
        private readonly IEmailService emailService;
        private readonly IJwtService jwtService;
        private readonly IConfiguration configuration;
        private readonly IHttpContextAccessor httpContextAccessor;
        private readonly AppDbContext _dbContext;

        private const string AccessTokenCookie = AuthConstants.AccessTokenCookie;
        private const string RefreshTokenCookie = AuthConstants.RefreshTokenCookie;

        private HttpResponse Response => httpContextAccessor.HttpContext!.Response;
        private HttpRequest Request => httpContextAccessor.HttpContext!.Request;

        public CustomerService(
            ICustomerOtpRepository otpRepository,
            ICustomerRepository customerRepository,
            IEmailService emailService,
            IJwtService jwtService,
            IConfiguration configuration,
            IHttpContextAccessor httpContextAccessor,
            AppDbContext dbContext)
        {
            this.otpRepository = otpRepository;
            this.customerRepository = customerRepository;
            this.emailService = emailService;
            this.jwtService = jwtService;
            this.configuration = configuration;
            this.httpContextAccessor = httpContextAccessor;
            _dbContext = dbContext;
        }

        private string HashValue(string plainValue)
        {
            string secretKey = configuration[SystemConstants.OtpSecretKey]
                ?? throw new InvalidOperationException(ApiMessages.ErrOtpSecretNotConfigured);

            byte[] keyBytes = Encoding.UTF8.GetBytes(secretKey);
            byte[] valueBytes = Encoding.UTF8.GetBytes(plainValue);
            byte[] hash = HMACSHA256.HashData(keyBytes, valueBytes);
            return Convert.ToHexString(hash);
        }


        public async Task SendOtpAsync(string email)
        {

            Customer? customer = await _dbContext.Customers
                .FirstOrDefaultAsync(x => x.Email == email);

            if (customer != null && !customer.IsActive)
                throw new UnauthorizedAccessException(ApiMessages.CustomerBlocked);

            string plainCode = new Random().Next(1000, 9999).ToString();
            string hashedCode = HashValue(plainCode);

            CustomerOtp? existingOtp = await otpRepository.FirstOrDefaultAsync(x => x.Email == email);

            if (existingOtp != null)
            {
                existingOtp.Code = hashedCode;
                existingOtp.ExpiryAt = DateTime.UtcNow.AddMinutes(10);
                existingOtp.IsUsed = false;
                existingOtp.CreatedAt = DateTime.UtcNow;
                otpRepository.Update(existingOtp);
            }
            else
            {
                CustomerOtp otp = new CustomerOtp
                {
                    Email = email,
                    Code = hashedCode,
                    ExpiryAt = DateTime.UtcNow.AddMinutes(10),
                    IsUsed = false,
                    CreatedAt = DateTime.UtcNow
                };

                await otpRepository.AddAsync(otp);
            }

            await otpRepository.SaveChangesAsync();
            await emailService.SendAsync(email, ApiMessages.OtpEmailSubject, plainCode);
        }

        public async Task<CustomerAuthResponseDto?> VerifyOtpAndSignInAsync(string email, string code, string? name)
        {
            string hashedCode = HashValue(code);
            CustomerOtp? otp = await otpRepository.GetValidOtpAsync(email, hashedCode);

            if (otp == null)
                return null;
            Customer? customer = await _dbContext.Customers
                .FirstOrDefaultAsync(x => x.Email == email);

            if (customer != null && !customer.IsActive)
                throw new UnauthorizedAccessException(ApiMessages.CustomerBlocked);

            otp.IsUsed = true;
            otpRepository.Update(otp);
            await otpRepository.SaveChangesAsync();

            if (customer != null)
            {

                if (customer.IsDeleted)
                {
                    customer.IsDeleted = false;
                    customer.IsActive = true;
                }

                customer.IsEmailVerified = true;

                if (!string.IsNullOrWhiteSpace(name))
                    customer.Name = name;

                customerRepository.Update(customer);
                await customerRepository.SaveChangesAsync();
            }
            else
            {

                customer = await RegisterCustomerAsync(email, name);
            }

            return await SaveAndReturnTokens(otp, customer);
        }

        public async Task<CustomerAuthResponseDto?> RefreshTokenAsync()
        {
            string? rawRefreshToken = Request.Cookies[RefreshTokenCookie];

            if (string.IsNullOrWhiteSpace(rawRefreshToken))
                return null;

            string hashedRefreshToken = HashValue(rawRefreshToken);
            CustomerOtp? otp = await otpRepository.GetByRefreshTokenAsync(hashedRefreshToken);

            if (otp == null)
                return null;

            Customer? customer = await _dbContext.Customers
                .FirstOrDefaultAsync(x => x.Email == otp.Email);

            if (customer == null)
                return null;

            if (!customer.IsActive)
                throw new UnauthorizedAccessException(ApiMessages.CustomerBlocked);

            return await SaveAndReturnTokens(otp, customer);
        }

        public void Logout()
        {
            Response.Cookies.Delete(AccessTokenCookie, new CookieOptions { Path = "/" });
            Response.Cookies.Delete(RefreshTokenCookie, new CookieOptions
            {
                Path = AuthConstants.RefreshTokenCookiePath
            });
        }

        private async Task<Customer> RegisterCustomerAsync(string email, string? name)
        {
            Customer customer = new Customer
            {
                Name = name,
                Email = email,
                CreatedAt = DateTime.UtcNow,
                IsEmailVerified = true,
                IsActive = true
            };

            await customerRepository.AddAsync(customer);
            await customerRepository.SaveChangesAsync();

            return customer;
        }

        private async Task<CustomerAuthResponseDto> SaveAndReturnTokens(CustomerOtp otp, Customer customer)
        {
            int jwtExpiryMinutes = int.Parse(
                configuration[SystemConstants.JwtSettingsSection + ":" + SystemConstants.JwtDurationInMinutes]
                ?? SystemConstants.DefaultJwtExpiry);

            int refreshExpiryMinutes = int.Parse(
                configuration[SystemConstants.JwtSettingsSection + ":" + SystemConstants.JwtRefreshExpiry]
                ?? SystemConstants.DefaultRefreshExpiry);

            string jwtToken = jwtService.GenerateCustomerToken(customer);
            string plainRefreshToken = jwtService.GenerateRefreshToken();

            otp.RefreshTokenHash = HashValue(plainRefreshToken);
            otp.RefreshTokenExpiryAt = DateTime.UtcNow.AddMinutes(refreshExpiryMinutes);
            otpRepository.Update(otp);
            await otpRepository.SaveChangesAsync();

            Response.Cookies.Append(AccessTokenCookie, jwtToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddMinutes(jwtExpiryMinutes)
            });

            Response.Cookies.Append(RefreshTokenCookie, plainRefreshToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Path = AuthConstants.RefreshTokenCookiePath,
                Expires = DateTimeOffset.UtcNow.AddMinutes(refreshExpiryMinutes)
            });

            return new CustomerAuthResponseDto
            {
                Token = jwtToken,
                User = new CustomerUserDto
                {
                    Id = customer.Id,
                    Name = customer.Name,
                    Email = customer.Email,
                    ContactNumber = customer.ContactNumber
                }
            };
        }

        public async Task<CustomerProfileResponse> GetCustomerProfile(int customerId)
        {
            Customer? customer = await customerRepository.FirstOrDefaultAsync(
                x => x.Id == customerId && !x.IsDeleted);

            if (customer == null)
                throw new KeyNotFoundException(ApiMessages.CustomerNotFound);

            return new CustomerProfileResponse
            {
                Email = customer.Email,
                ContactNumber = customer.ContactNumber
            };
        }

        public async Task UpdatePhone(int customerId, string contactNumber)
        {
            Customer? customer = await customerRepository.FirstOrDefaultAsync(
                x => x.Id == customerId && !x.IsDeleted);

            if (customer == null)
                throw new KeyNotFoundException(ApiMessages.CustomerNotFound);

            bool isNumberTaken = await customerRepository.ExistsAsync(
                x => x.ContactNumber == contactNumber && x.Id != customerId
            );

            if (isNumberTaken)
                throw new InvalidOperationException(ApiMessages.MobileAlreadyInUse);

            customer.ContactNumber = contactNumber;

            customerRepository.Update(customer);
            await customerRepository.SaveChangesAsync();
        }
    }
}