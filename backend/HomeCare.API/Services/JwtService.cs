using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Models.Entities;
using HomeCare.API.Services.Interfaces;
using Microsoft.IdentityModel.Tokens;

namespace HomeCare.API.Services
{
    public class JwtService : IJwtService
    {
        private readonly IConfiguration _configuration;

        public JwtService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateToken(Admin admin)
        {
            IConfigurationSection jwtSettings = _configuration.GetSection("JwtSettings");

            List<Claim> claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
                new Claim(ClaimTypes.Email, admin.Email),
                new Claim(ClaimTypes.Role, admin.Role),
            };

            SymmetricSecurityKey key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings["Key"]!)
            );

            SigningCredentials creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            JwtSecurityToken token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(
                    Convert.ToDouble(jwtSettings["DurationInMinutes"])
                ),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateCustomerToken(Customer customer)
        {
            IConfigurationSection jwtSettings = _configuration.GetSection(
                SystemConstants.JwtSettingsSection
            );

            string key =
                jwtSettings[SystemConstants.JwtKey]
                ?? throw new InvalidOperationException(ApiMessages.ErrJwtKeyNotConfigured);
            string issuer =
                jwtSettings[SystemConstants.JwtIssuer]
                ?? throw new InvalidOperationException(ApiMessages.ErrJwtIssuerNotConfigured);
            string audience =
                jwtSettings[SystemConstants.JwtAudience]
                ?? throw new InvalidOperationException(ApiMessages.ErrJwtAudienceNotConfigured);

            int expiryMinutes = int.Parse(
                jwtSettings[SystemConstants.JwtDurationInMinutes]
                    ?? SystemConstants.DefaultJwtExpiry
            );

            Claim[] claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, customer.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, customer.Email),
                new Claim(AuthConstants.ClaimName, customer.Name ?? string.Empty),
                new Claim(AuthConstants.ClaimRole, AuthConstants.ClaimRoleCustomer),
                new Claim(AuthConstants.ClaimIsEmailVerified, customer.IsEmailVerified.ToString()),
            };

            SymmetricSecurityKey securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)
            );
            SigningCredentials credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256
            );

            JwtSecurityToken token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateRefreshToken()
        {
            return Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        }
    }
}
