using AutoMapper;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.DTOs;

namespace HomeCare.API.Helpers.Mappers
{
    public class ServicePartnerMappingProfile : Profile
    {
        public ServicePartnerMappingProfile()
        {

            CreateMap<ServicePartner, ServicePartnerDetailResponse>()
                .ForMember(dest => dest.ServiceTypeName,
                    opt => opt.MapFrom(src =>
                        src.ServiceType != null ? src.ServiceType.Name : string.Empty))

                .ForMember(dest => dest.ServicesOffered,
                    opt => opt.MapFrom(src => src.Services));

            CreateMap<ServicePartnerEducation, EducationResponse>();

            CreateMap<ServicePartnerExperience, ExperienceResponse>();

            CreateMap<ServicePartnerSkill, SkillResponse>()
                .ForMember(dest => dest.CategoryName,
                    opt => opt.MapFrom(src =>
                        src.Category != null ? src.Category.Name : string.Empty));

            CreateMap<ServicePartnerService, ServiceOfferedResponse>()
                .ForMember(dest => dest.SubCategoryId,
                    opt => opt.MapFrom(src => src.SubCategoryId))
                .ForMember(dest => dest.SubCategoryName,
                    opt => opt.MapFrom(src =>
                        src.SubCategory != null ? src.SubCategory.Name : string.Empty));

            CreateMap<ServicePartnerLanguage, LanguageResponse>()
                .ForMember(dest => dest.Language,
                    opt => opt.MapFrom(src => src.Language.ToString()))
                .ForMember(dest => dest.Proficiency,
                    opt => opt.MapFrom(src => src.Proficiency.ToString()));

            CreateMap<ServicePartnerDocument, DocumentResponse>()
                .ForMember(dest => dest.FileUrl,
                    opt => opt.MapFrom(src => src.FilePath));

            CreateMap<EducationRequest, ServicePartnerEducation>();
            CreateMap<ExperienceRequest, ServicePartnerExperience>();
            CreateMap<LanguageRequest, ServicePartnerLanguage>();
        }
    }
}