using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class AdminProfileService : IAdminProfileService
    {
        private readonly IAdminRepository _repo;
        private readonly IUnitOfWork _unitOfWork;

        private readonly PasswordService _passwordService;

        private readonly IWebHostEnvironment _env;

        public AdminProfileService(
            IAdminRepository repo,
            IUnitOfWork unitOfWork,
            PasswordService passwordService,
            IWebHostEnvironment env
        )
        {
            _repo = repo;
            _unitOfWork = unitOfWork;
            _passwordService = passwordService;
            _env = env;
        }

        public async Task<AdminProfileDto> GetProfile(int userId)
        {
            Admin? admin = await _repo.GetByIdAsync(userId);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            return new AdminProfileDto
            {
                UserName = $"{admin.FirstName} {admin.LastName}",
                Role = admin.Role,
                Email = admin.Email,
                Mobile = admin.MobileNumber,
                Address = admin.Address,
                ProfilePhotoUrl = admin.ProfilePictureUrl,
            };
        }

        public async Task UpdateContact(int userId, UpdateContactDto dto)
        {
            Admin? admin = await _repo.GetByIdAsync(userId);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            // Email uniqueness check — only if a new email is provided and it differs
            if (
                !string.IsNullOrWhiteSpace(dto.Email)
                && !string.Equals(dto.Email, admin.Email, StringComparison.OrdinalIgnoreCase)
            )
            {
                Admin? existing = await _repo.GetByEmailAsync(dto.Email);
                if (existing != null && existing.Id != userId)
                    throw new BadRequestException(ApiMessages.EmailAlreadyInUse);
            }

            // Mobile uniqueness check — only if a new mobile is provided and it differs
            if (!string.IsNullOrWhiteSpace(dto.Mobile) && dto.Mobile != admin.MobileNumber)
            {
                Admin? existing = await _repo.GetByMobileAsync(dto.Mobile);
                if (existing != null && existing.Id != userId)
                    throw new BadRequestException(ApiMessages.MobileAlreadyInUse);
            }

            admin.Email = dto.Email ?? admin.Email;
            admin.MobileNumber = dto.Mobile ?? admin.MobileNumber;
            admin.Address = dto.Address ?? admin.Address;

            _repo.Update(admin);
            await _unitOfWork.SaveAsync();
        }

        public async Task ChangePassword(int userId, ChangePasswordDto dto)
        {
            Admin? admin = await _repo.GetByIdAsync(userId);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            bool isValid = _passwordService.Verify(
                dto.CurrentPassword,
                admin.PasswordHash,
                admin.PasswordSalt
            );

            if (!isValid)
                throw new BadRequestException(ApiMessages.CurrentPasswordIncorrect);

            // Reject same password as current
            bool isSamePassword = _passwordService.Verify(
                dto.NewPassword,
                admin.PasswordHash,
                admin.PasswordSalt
            );

            if (isSamePassword)
                throw new BadRequestException(ApiMessages.SamePasswordNotAllowed);

            (string hash, string salt) = _passwordService.CreateHash(dto.NewPassword);

            admin.PasswordHash = hash;
            admin.PasswordSalt = salt;

            _repo.Update(admin);
            await _unitOfWork.SaveAsync();
        }

        public async Task<string> UploadProfilePhoto(int userId, IFormFile? file)
        {
            if (file == null || file.Length == 0)
                throw new BadRequestException(ApiMessages.ProfilePhotoRequired);

            string ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            string[] allowedTypes = AdminProfileConstants.AllowedPhotoExtensions;

            if (!allowedTypes.Contains(ext))
                throw new BadRequestException(ApiMessages.ProfilePhotoInvalidType);

            if (file.Length > AdminProfileConstants.MaxPhotoSizeBytes)
                throw new BadRequestException(ApiMessages.ProfilePhotoTooLarge);

            Admin? admin = await _repo.GetByIdAsync(userId);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            string fileName = Guid.NewGuid() + Path.GetExtension(file.FileName).ToLowerInvariant();

            string directory = Path.Combine(_env.WebRootPath, AdminProfileConstants.PhotoDirectory);

            if (!Directory.Exists(directory))
                Directory.CreateDirectory(directory);

            // Delete old photo file from disk if one exists
            if (!string.IsNullOrWhiteSpace(admin.ProfilePictureUrl))
                DeletePhotoFile(admin.ProfilePictureUrl);

            string path = Path.Combine(directory, fileName);

            await using FileStream stream = new FileStream(path, FileMode.Create);
            await file.CopyToAsync(stream);

            admin.ProfilePictureUrl = AdminProfileConstants.PhotoUrlPrefix + fileName;

            _repo.Update(admin);
            await _unitOfWork.SaveAsync();

            return admin.ProfilePictureUrl;
        }

        public async Task DeleteProfilePhoto(int userId)
        {
            Admin? admin = await _repo.GetByIdAsync(userId);

            if (admin == null)
                throw new NotFoundException(ApiMessages.AdminNotFound);

            if (string.IsNullOrWhiteSpace(admin.ProfilePictureUrl))
                throw new BadRequestException(ApiMessages.NoPhotoToDelete);

            DeletePhotoFile(admin.ProfilePictureUrl);

            admin.ProfilePictureUrl = null;

            _repo.Update(admin);
            await _unitOfWork.SaveAsync();
        }

        private void DeletePhotoFile(string relativePath)
        {
            string allowedRoot = Path.GetFullPath(
                Path.Combine(_env.WebRootPath, AdminProfileConstants.PhotoDirectory)
            );
            string fullPath = Path.GetFullPath(
                Path.Combine(_env.WebRootPath, relativePath.TrimStart('/'))
            );

            if (!fullPath.StartsWith(allowedRoot, StringComparison.OrdinalIgnoreCase))
                return;

            if (File.Exists(fullPath))
                File.Delete(fullPath);
        }
    }
}
