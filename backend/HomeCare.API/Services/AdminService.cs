using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using System.Text.RegularExpressions;
using HomeCare.API.Helpers.EmailTemplates;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class AdminService(IGenericRepository<Admin> _adminRepository, IUnitOfWork _unitOfWork, IEmailService _emailService, PasswordService _passwordService) : IAdminService
    {
        public async Task<PagedResult<AdminListResponse>> GetAdminsAsync(AdminFilterRequest request)
        {
            string sortBy = request.SortBy?.ToLower() switch
            {
                "id" or null or "" => nameof(Admin.Id),
                "name" => nameof(Admin.FirstName),
                "email" => nameof(Admin.Email),
                _ => nameof(Admin.Id)
            };

            return await _adminRepository.GetPagedAsync(
                predicate: a => request.IsActive == null || a.IsActive == request.IsActive,
                selector: a => new AdminListResponse
                {
                    Id = a.Id,
                    Name = $"{a.FirstName} {a.LastName}",
                    Email = a.Email,
                    IsActive = a.IsActive
                },
                pageRequest: new AdminFilterRequest
                {
                    PageNumber = request.PageNumber,
                    PageSize = request.PageSize,
                    SortBy = sortBy,
                    SortDirection = request.SortDirection,
                    IsActive = request.IsActive
                }
            );
        }

        public async Task<AdminResponse> GetAdminByIdAsync(int id)
        {
            Admin? admin = await _adminRepository.GetByIdAsync(id);
            if (admin is null || admin.IsDeleted)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            return MapToResponse(admin);
        }

        public async Task<AdminResponse> CreateAdminAsync(CreateAdminRequest request)
        {
            if (request.Password != request.ConfirmPassword)
                throw new BadRequestException(ApiMessages.PasswordMismatch);

            if (!IsValidPassword(request.Password))
                throw new BadRequestException(ApiMessages.PasswordInvalid);

            bool emailExists = await _adminRepository.ExistsAsync(a => a.Email == request.Email && !a.IsDeleted);
            if (emailExists)
                throw new BadRequestException(ApiMessages.EmailAlreadyInUse);
            if (!IsValidMobile(request.MobileNumber))
                throw new BadRequestException(ApiMessages.InvalidMobile);
            bool mobileExists = await _adminRepository.ExistsAsync(a => a.MobileNumber == request.MobileNumber && !a.IsDeleted);
            if (mobileExists)
                throw new BadRequestException(ApiMessages.MobileAlreadyInUse);
            (string hash, string salt) = _passwordService.CreateHash(request.Password);

            string[] nameParts = request.Name.Trim().Split(' ', 2);
            string firstName = nameParts[0];
            string lastName = nameParts.Length > 1 ? nameParts[1] : string.Empty;

            Admin? existing = await _adminRepository.FirstOrDefaultAsync(a => a.Email == request.Email && a.IsDeleted);

            if (existing != null)
            {
                existing.FirstName = firstName;
                existing.LastName = lastName;
                existing.MobileNumber = request.MobileNumber;
                existing.PasswordHash = hash;
                existing.PasswordSalt = salt;
                existing.IsDeleted = false;
                existing.IsActive = true;
                existing.UpdatedAt = DateTime.UtcNow;

                _adminRepository.Update(existing);
                await _unitOfWork.SaveAsync();

                await SendWelcomeEmailAsync(existing.Email, $"{existing.FirstName} {existing.LastName}", request.Password);
                return MapToResponse(existing);
            }

            Admin admin = new Admin
            {
                FirstName = firstName,
                LastName = lastName,
                Email = request.Email,
                MobileNumber = request.MobileNumber,
                PasswordHash = hash,
                PasswordSalt = salt,
                Address = string.Empty,
                IsActive = true
            };

            await _adminRepository.AddAsync(admin);
            await _unitOfWork.SaveAsync();

            await SendWelcomeEmailAsync(admin.Email, $"{admin.FirstName} {admin.LastName}", request.Password);
            return MapToResponse(admin);
        }

        public async Task<AdminResponse> UpdateAdminAsync(int id, UpdateAdminRequest request)
        {
            Admin? admin = await _adminRepository.GetByIdAsync(id);
            if (admin is null || admin.IsDeleted)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            bool emailTaken = await _adminRepository.ExistsAsync(a => a.Email == request.Email && a.Id != id && !a.IsDeleted);
            if (emailTaken)
                throw new BadRequestException(ApiMessages.EmailAlreadyInUse);
            if (!IsValidMobile(request.MobileNumber))
                throw new BadRequestException(ApiMessages.InvalidMobile);
            bool mobileTaken = await _adminRepository.ExistsAsync(a => a.MobileNumber == request.MobileNumber && a.Id != id && !a.IsDeleted);
            if (mobileTaken)
                throw new BadRequestException(ApiMessages.MobileAlreadyInUse);
            string[] nameParts = request.Name.Trim().Split(' ', 2);
            admin.FirstName = nameParts[0];
            admin.LastName = nameParts.Length > 1 ? nameParts[1] : string.Empty;
            admin.Email = request.Email;
            admin.MobileNumber = request.MobileNumber;
            admin.UpdatedAt = DateTime.UtcNow;

            _adminRepository.Update(admin);
            await _unitOfWork.SaveAsync();

            return MapToResponse(admin);
        }

        public async Task DeleteAdminAsync(int id)
        {
            Admin? admin = await _adminRepository.GetByIdAsync(id);
            if (admin is null || admin.IsDeleted)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            admin.IsDeleted = true;
            admin.UpdatedAt = DateTime.UtcNow;
            _adminRepository.Update(admin);
            await _unitOfWork.SaveAsync();
        }
        private static AdminResponse MapToResponse(Admin admin) => new AdminResponse
        {
            Id = admin.Id,
            Name = $"{admin.FirstName} {admin.LastName}",
            Email = admin.Email,
            MobileNumber = admin.MobileNumber,
            IsActive = admin.IsActive
        };

        private async Task SendWelcomeEmailAsync(string email, string fullName, string password)
        {
            await _emailService.SendRawAsync(
                email,
                ApiMessages.WelcomeEmailSubject,
                AdminEmailTemplate.Build(fullName, email, password)
            );
        }

        private static bool IsValidPassword(string password)
        {
            return Regex.IsMatch(password,
                @"^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()\-_=+\[\]{};':""\\|,.<>\/?]).{8,15}$");
        }

        private static bool IsValidMobile(string mobile)
        {
            return Regex.IsMatch(mobile, @"^\d{10}$");
        }
    }
}