using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Response;
using Microsoft.EntityFrameworkCore;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Enums;


namespace HomeCare.API.Data.Repositories
{
    public class ServicePartnerRepository : GenericRepository<ServicePartner>, IServicePartnerRepository
    {
        private readonly AppDbContext _context;

        public ServicePartnerRepository(AppDbContext context) : base(context)
        {
            _context = context;
        }

        public async Task<bool> EmailExistsAsync(string email)
            => await _context.ServicePartners
                .AnyAsync(sp => sp.Email.ToLower() == email.ToLower() && !sp.IsDeleted);

        public async Task<bool> MobileExistsAsync(string mobile)
            => await _context.ServicePartners
                .AnyAsync(sp => sp.Mobile == mobile && !sp.IsDeleted);
        public async Task<ServicePartner?> GetByIdWithAllAsync(int id)
            => await _context.ServicePartners
                .IgnoreQueryFilters()
                .Include(sp => sp.Educations.Where(e => !e.IsDeleted))
                .Include(sp => sp.Experiences.Where(e => !e.IsDeleted))
                .Include(sp => sp.Skills.Where(s => !s.IsDeleted))
                    .ThenInclude(s => s.Category)
                .Include(sp => sp.Services.Where(s => !s.IsDeleted))
                    .ThenInclude(s => s.SubCategory)
                .Include(sp => sp.Languages.Where(l => !l.IsDeleted))
                .Include(sp => sp.Documents.Where(d => !d.IsDeleted))
                .Include(sp => sp.ServiceType)
                .FirstOrDefaultAsync(sp => sp.Id == id && !sp.IsDeleted);

        public async Task<PagedResult<AvailableExpertResponseDto>>
        GetAvailableExpertsAsync(int serviceId, int pageNumber, int pageSize)
        {
            var query = _context.ServicePartnerServices
                .Where(sps =>
                    !sps.IsDeleted &&
                    sps.ServicePartner != null &&
                    sps.ServicePartner.Status == PartnerStatus.Active &&
                    !sps.ServicePartner.IsDeleted &&
                    sps.SubCategory != null &&
                    sps.SubCategory.Services.Any(s => s.Id == serviceId && !s.IsDeleted))
                .Select(sps => sps.ServicePartner!)
                .Distinct();

            int totalCount = await query.CountAsync();

            var data = await query
                .OrderBy(sp => sp.FullName)
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(sp => new AvailableExpertResponseDto
                {
                    Id = sp.Id,
                    FullName = sp.FullName,
                    ProfileImageUrl = sp.ProfileImageUrl,
                    ServiceType = sp.ServiceType != null ? sp.ServiceType.Name : null,
                    IsVerified = sp.Status == PartnerStatus.Active,
                    PhoneNumber = sp.Mobile,
                })
                .ToListAsync();

            return new PagedResult<AvailableExpertResponseDto>
            {
                Items = data,
                TotalCount = totalCount
            };
        }

    }
}