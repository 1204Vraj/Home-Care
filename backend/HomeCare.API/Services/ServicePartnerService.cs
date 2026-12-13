using System.Linq.Expressions;
using AutoMapper;
using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

using ServicePartnerServiceEntity = HomeCare.API.Models.Entities.ServicePartnerService;

namespace HomeCare.API.Services
{
    public class ServicePartnerService(
        IServicePartnerRepository servicePartnerRepository,
        IUnitOfWork unitOfWork,
        IWebHostEnvironment webHostEnvironment,
        IMapper mapper)
        : IServicePartnerService
    {
        private static readonly string[] AllowedDocumentExtensions =
            [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];

        private static readonly string[] AllowedImageExtensions =
            [".jpg", ".jpeg", ".png", ".webp"];

        public async Task<RegisterServicePartnerResponse> RegisterAsync(
            RegisterServicePartnerRequest request)
        {
            if (await servicePartnerRepository.EmailExistsAsync(request.Email))
                throw new BadRequestException(ApiMessages.EmailAlreadyInUse);

            if (await servicePartnerRepository.MobileExistsAsync(request.Mobile))
                throw new BadRequestException(ApiMessages.MobileAlreadyInUse);

            string? profileImageUrl = null;

            if (request.ProfileImage is { Length: > 0 })
            {
                FileSaveResult saveResult = await SaveFileAsync(
                    request.ProfileImage,
                    "uploads/service-partners/profiles",
                    AllowedImageExtensions);

                if (!saveResult.Success)
                    return Fail(saveResult.Error!);

                profileImageUrl = saveResult.RelativePath;
            }

            List<(string FileName, string FilePath, long SizeBytes)> savedDocuments = new();

            foreach (IFormFile file in request.Documents)
            {
                FileSaveResult saveResult = await SaveFileAsync(
                    file,
                    "uploads/service-partners/documents",
                    AllowedDocumentExtensions);

                if (!saveResult.Success)
                    return Fail(saveResult.Error!);

                savedDocuments.Add((file.FileName, saveResult.RelativePath!, file.Length));
            }

            var partner = new ServicePartner
            {
                ExternalId = Guid.NewGuid(),
                FullName = request.FullName.Trim(),
                Dob = DateTime.SpecifyKind(request.Dob, DateTimeKind.Utc),
                Gender = request.Gender,
                Mobile = request.Mobile.Trim(),
                Email = request.Email.Trim().ToLower(),
                ServiceTypeId = request.ServiceTypeId,
                PermanentAddress = request.PermanentAddress.Trim(),
                ResidentialAddress = request.ResidentialAddress?.Trim(),
                ProfileImageUrl = profileImageUrl,
                Status = PartnerStatus.Pending,
                IsDeleted = false,
                Educations = mapper.Map<List<ServicePartnerEducation>>(request.Educations),
                Experiences = request.Experiences
                    .Select(exp => new ServicePartnerExperience
                    {
                        CompanyName = exp.CompanyName,
                        Role = exp.Role,
                        FromDate = ToUtc(exp.FromDate),
                        ToDate = exp.ToDate.HasValue ? ToUtc(exp.ToDate.Value) : null
                    }).ToList(),
                Languages = mapper.Map<List<ServicePartnerLanguage>>(request.Languages),
                Skills = request.SkillCategoryIds
                    .Distinct()
                    .Select(id => new ServicePartnerSkill { CategoryId = id })
                    .ToList(),
                Services = request.ServiceSubCategoryIds
                    .Distinct()
                    .Select(id => new ServicePartnerServiceEntity { SubCategoryId = id })
                    .ToList(),
                Documents = savedDocuments
                    .Select(d => new ServicePartnerDocument
                    {
                        FileName = d.FileName,
                        FilePath = d.FilePath
                    }).ToList()
            };

            await servicePartnerRepository.AddAsync(partner);
            await unitOfWork.SaveAsync();

            return new RegisterServicePartnerResponse
            {
                Success = true,
                Message = ApiMessages.ServicePartnerApplicationSubmitted,
                ExternalId = partner.ExternalId
            };
        }

        public async Task<ServicePartnerDetailResponse?> GetByIdAsync(int id)
        {
            ServicePartner? partner = await servicePartnerRepository.GetByIdWithAllAsync(id);
            if (partner == null)
                throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            return mapper.Map<ServicePartnerDetailResponse>(partner);
        }

        public async Task<(bool Success, string Message)> ApproveAsync(int id)
        {
            ServicePartner? partner = await servicePartnerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            if (partner.Status == PartnerStatus.Active)
                return (false, ApiMessages.ServicePartnerAlreadyActive(partner.FullName));

            if (partner.Status != PartnerStatus.Pending)
                return (false, ApiMessages.ServicePartnerApproveOnlyPending(partner.Status.ToString()));

            partner.Status = PartnerStatus.Active;
            partner.UpdatedAt = DateTime.UtcNow;

            servicePartnerRepository.Update(partner);
            await unitOfWork.SaveAsync();

            return (true, ApiMessages.ServicePartnerApproved(partner.FullName));
        }

        public async Task<(bool Success, string Message)> RejectAsync(int id)
        {
            ServicePartner? partner = await servicePartnerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            if (partner.Status != PartnerStatus.Pending)
                return (false, ApiMessages.ServicePartnerRejectOnlyPending(partner.Status.ToString()));

            partner.Status = PartnerStatus.Rejected;
            partner.UpdatedAt = DateTime.UtcNow;

            servicePartnerRepository.Update(partner);
            await unitOfWork.SaveAsync();

            return (true, ApiMessages.ServicePartnerRejected(partner.FullName));
        }

        public async Task<(bool Success, string Message)> DeactivateAsync(int id)
        {
            ServicePartner? partner = await servicePartnerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            if (partner.Status != PartnerStatus.Active)
                return (false, ApiMessages.ServicePartnerDeactivateOnlyActive(partner.Status.ToString()));

            partner.Status = PartnerStatus.Inactive;
            partner.UpdatedAt = DateTime.UtcNow;

            servicePartnerRepository.Update(partner);
            await unitOfWork.SaveAsync();

            return (true, ApiMessages.ServicePartnerDeactivated(partner.FullName));
        }

        public async Task<(bool Success, string Message)> ReactivateAsync(int id)
        {
            ServicePartner? partner = await servicePartnerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            if (partner.Status != PartnerStatus.Inactive)
                return (false, ApiMessages.ServicePartnerReactivateOnlyInactive(partner.Status.ToString()));
            partner.Status = PartnerStatus.Active;
            partner.UpdatedAt = DateTime.UtcNow;

            servicePartnerRepository.Update(partner);
            await unitOfWork.SaveAsync();

            return (true, ApiMessages.ServicePartnerReactivated(partner.FullName));
        }

        public async Task<IEnumerable<ServicePartner>> GetAllAsync()
            => await servicePartnerRepository.GetAllAsync();

        Task<ServicePartner?> IGenericService<ServicePartner>.GetByIdAsync(int id)
            => servicePartnerRepository.GetByIdAsync(id);

        public Task<ServicePartner?> FirstOrDefaultAsync(Expression<Func<ServicePartner, bool>> predicate)
            => servicePartnerRepository.FirstOrDefaultAsync(predicate);

        public Task<ServicePartner?> SingleOrDefaultAsync(Expression<Func<ServicePartner, bool>> predicate)
            => servicePartnerRepository.SingleOrDefaultAsync(predicate);

        public Task<bool> ExistsAsync(Expression<Func<ServicePartner, bool>> predicate)
            => servicePartnerRepository.ExistsAsync(predicate);

        public async Task<ServicePartner> AddAsync(ServicePartner entity)
        {
            await servicePartnerRepository.AddAsync(entity);
            await unitOfWork.SaveAsync();
            return entity;
        }

        public async Task<ServicePartner> UpdateAsync(int id, ServicePartner entity)
        {
            if (!await servicePartnerRepository.ExistsAsync(x => x.Id == id))
                throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            servicePartnerRepository.Update(entity);
            await unitOfWork.SaveAsync();
            return entity;
        }

        public async Task DeleteAsync(int id)
        {
            ServicePartner? entity = await servicePartnerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound("Service partner"));

            servicePartnerRepository.Delete(entity);
            await unitOfWork.SaveAsync();
        }

        public Task<PagedResult<TResult>> GetPagedAsync<TResult>(
            Expression<Func<ServicePartner, bool>>? predicate,
            Expression<Func<ServicePartner, TResult>> selector,
            PageRequest pageRequest)
            => servicePartnerRepository.GetPagedAsync(predicate, selector, pageRequest);

        private async Task<FileSaveResult> SaveFileAsync(
            IFormFile file, string subFolder, string[] allowedExtensions)
        {
            string ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            string uniqueFileName = $"{Guid.NewGuid()}{ext}";
            string fullPath = Path.Combine(webHostEnvironment.WebRootPath, subFolder, uniqueFileName);

            await using FileStream stream = new(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            return FileSaveResult.Ok($"/{subFolder}/{uniqueFileName}");
        }

        private static RegisterServicePartnerResponse Fail(string message)
            => new() { Success = false, Message = message };

        private static DateTime ToUtc(DateTime date)
            => DateTime.SpecifyKind(date, DateTimeKind.Utc);
    }

    internal sealed class FileSaveResult
    {
        public bool Success { get; private set; }
        public string? Error { get; private set; }
        public string? RelativePath { get; private set; }

        public static FileSaveResult Ok(string path) => new() { Success = true, RelativePath = path };
        public static FileSaveResult Failure(string e) => new() { Success = false, Error = e };
    }
}