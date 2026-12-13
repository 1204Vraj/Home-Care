using HomeCare.API.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class ServiceService : IServiceService
    {
        private readonly IGenericRepository<Service> _repository;
        private readonly IGenericRepository<ServiceImage> _imageRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IServiceRepository _serviceRepository;
        private readonly IImageService _imageService;

        public ServiceService(
            IGenericRepository<Service> repository,
            IGenericRepository<ServiceImage> imageRepository,
            IUnitOfWork unitOfWork,
            IServiceRepository serviceRepository,
            IImageService imageService
        )
        {
            _repository = repository;
            _imageRepository = imageRepository;
            _unitOfWork = unitOfWork;
            _serviceRepository = serviceRepository;
            _imageService = imageService;
        }

        public async Task<PagedResult<ServiceResponseDto>> GetAllAsync(
            ServiceFilterRequest filter,
            string baseUrl = ""
        )
        {
            PagedResult<Service> pagedServices = await _serviceRepository.GetPagedWithFiltersAsync(
                filter
            );

            return new PagedResult<ServiceResponseDto>
            {
                TotalCount = pagedServices.TotalCount,
                Items = pagedServices.Items.Select(s => MapToDto(s, baseUrl)).ToList(),
            };
        }

        public async Task<List<ServiceResponseDto>> GetServicesBySubCategoryAsync(
            int subCategoryId,
            string baseUrl = ""
        )
        {
            List<Service> services = await _serviceRepository.GetBySubCategory(subCategoryId);

            return services.Select(s => MapToDto(s, baseUrl)).ToList();
        }

        public async Task<ServiceResponseDto> GetByIdAsync(int id, string baseUrl = "")
        {
            Service? service = await _serviceRepository.GetServiceWithImages(id);

            if (service == null)
                throw new NotFoundException(ServiceMessages.NotFound);

            return MapToDto(service, baseUrl);
        }

        public async Task<int> CreateAsync(CreateServiceRequestDto dto, List<IFormFile>? images)
        {
            bool exists = await _repository.ExistsAsync(x =>
                x.ServiceSubCategoryId == dto.SubCategoryId
                && x.ServiceName.ToLower() == dto.ServiceName.ToLower()
            );

            if (exists)
                throw new BadRequestException(ServiceMessages.DuplicateName);

            Service entity = new Service
            {
                ServiceName = dto.ServiceName,
                ServiceSubCategoryId = dto.SubCategoryId,
                DurationMinutes = dto.DurationMinutes,
                Price = dto.Price,
                Commission = dto.Commission,
                IsActive = dto.IsActive,
                ServiceIncludes = dto.ServiceIncludes,
                ServiceExcludes = dto.ServiceExcludes,
            };

            await _repository.AddAsync(entity);
            await _unitOfWork.SaveAsync();

            if (images != null && images.Count > 0)
            {
                foreach (IFormFile file in images)
                {
                    string imagePath = await _imageService.SaveImageAsync(
                        file,
                        ImageFolderConstants.Services
                    );

                    ServiceImage image = new ServiceImage
                    {
                        ServiceId = entity.Id,
                        ImageUrl = imagePath,
                    };

                    await _imageRepository.AddAsync(image);
                }

                await _unitOfWork.SaveAsync();
            }

            return entity.Id;
        }

        public async Task<List<ServiceResponseDto>> GetServicesByServiceTypeAsync(
            int serviceTypeId,
            string baseUrl
        )
        {
            var services = await _serviceRepository.GetByServiceTypeAsync(serviceTypeId);

            return services.Select(s => MapToDto(s, baseUrl)).ToList();
        }

        public async Task UpdateAsync(int id, UpdateServiceRequestDto dto, List<IFormFile>? images)
        {
            Service service =
                await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ServiceMessages.NotFound);

            bool exists = await _repository.ExistsAsync(x =>
                x.Id != id
                && x.ServiceSubCategoryId == dto.SubCategoryId
                && x.ServiceName.ToLower() == dto.ServiceName.ToLower()
            );

            if (exists)
                throw new BadRequestException(ServiceMessages.DuplicateName);

            service.ServiceName = dto.ServiceName;
            service.DurationMinutes = dto.DurationMinutes;
            service.Price = dto.Price;
            service.Commission = dto.Commission;
            service.IsActive = dto.IsActive;
            service.ServiceSubCategoryId = dto.SubCategoryId;
            service.ServiceIncludes = dto.ServiceIncludes;
            service.ServiceExcludes = dto.ServiceExcludes;

            _repository.Update(service);

            if (dto.RemovedImageIds != null && dto.RemovedImageIds.Count > 0)
            {
                foreach (int imageId in dto.RemovedImageIds)
                {
                    ServiceImage? img = await _imageRepository.GetByIdAsync(imageId);

                    if (img != null)
                    {
                        _imageService.DeleteImage(img.ImageUrl);
                        _imageRepository.Delete(img);
                    }
                }
            }

            if (images != null && images.Count > 0)
            {
                foreach (IFormFile file in images)
                {
                    string imagePath = await _imageService.SaveImageAsync(
                        file,
                        ImageFolderConstants.Services
                    );

                    ServiceImage image = new ServiceImage { ServiceId = id, ImageUrl = imagePath };

                    await _imageRepository.AddAsync(image);
                }
            }

            await _unitOfWork.SaveAsync();
        }

        public async Task DeleteAsync(int id)
        {
            Service service =
                await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ServiceMessages.NotFound);

            service.IsDeleted = true;

            _repository.Update(service);

            await _unitOfWork.SaveAsync();
        }

        public async Task ToggleAvailabilityAsync(int id)
        {
            Service service =
                await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ServiceMessages.NotFound);

            service.IsActive = !service.IsActive;

            _repository.Update(service);

            await _unitOfWork.SaveAsync();
        }

        public async Task UpdateAvailabilityAsync(int id, bool isActive)
        {
            Service service =
                await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ServiceMessages.NotFound);
            service.IsActive = isActive;
            _repository.Update(service);
            await _unitOfWork.SaveAsync();
        }

        private static ServiceResponseDto MapToDto(Service s, string baseUrl = "")
        {
            return new ServiceResponseDto
            {
                Id = s.Id,
                ServiceName = s.ServiceName,
                ServiceSubCategoryId = s.ServiceSubCategoryId,
                SubCategoryName = s.SubCategory?.Name ?? string.Empty,
                CategoryName = s.SubCategory?.Category?.Name ?? string.Empty,
                      CategoryId = s.SubCategory?.CategoryId ?? 0,
                ServiceTypeName = s.SubCategory?.Category?.ServiceType?.Name ?? string.Empty,
                DurationMinutes = s.DurationMinutes,
                Price = s.Price,
                Commission = s.Commission,
                IsActive = s.IsActive,
                ServiceIncludes = s.ServiceIncludes,
                ServiceExcludes = s.ServiceExcludes,
                ServiceImages = (s.ServiceImages ?? new List<ServiceImage>())
                    .Select(img => new ServiceImageDto
                    {
                        Id = img.Id,
                        ImageUrl = string.IsNullOrEmpty(baseUrl)
                            ? img.ImageUrl
                            : $"{baseUrl}/{img.ImageUrl}",
                    })
                    .ToList(),
            };
        }

        public async Task<PagedResult<ServiceResponseDto>> GetServicesBySubCategoryPagedAsync(
            int subCategoryId,
            PageRequest pageRequest,
            string baseUrl = ""
        )
        {
            PagedResult<Service> paged = await _serviceRepository.GetBySubCategoryPagedAsync(
                subCategoryId,
                pageRequest
            );

            return new PagedResult<ServiceResponseDto>
            {
                TotalCount = paged.TotalCount,
                Items = paged.Items.Select(s => MapToDto(s, baseUrl)).ToList(),
            };
        }

        public async Task<PagedResult<ServiceResponseDto>> GetServicesByCategoryPagedAsync(
            int categoryId,
            PageRequest pageRequest,
            string baseUrl = ""
        )
        {
            PagedResult<Service> paged = await _serviceRepository.GetByCategoryPagedAsync(
                categoryId,
                pageRequest
            );

            return new PagedResult<ServiceResponseDto>
            {
                TotalCount = paged.TotalCount,
                Items = paged.Items.Select(s => MapToDto(s, baseUrl)).ToList(),
            };
        }
    }
}
