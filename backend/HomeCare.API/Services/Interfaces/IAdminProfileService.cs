using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.DTOs.RequestDTO;


namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminProfileService
{
   Task<AdminProfileDto> GetProfile(int userId);

        Task UpdateContact(int userId, UpdateContactDto dto);

        Task ChangePassword(int userId, ChangePasswordDto dto);

        Task<string> UploadProfilePhoto(int userId, IFormFile file);

        Task DeleteProfilePhoto(int userId);
}
}