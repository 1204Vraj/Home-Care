using FluentValidation;
using HomeCare.API.Models.DTOs;

namespace HomeCare.API.Models.Validators
{
    public static class FileConfig
    {
        public const long MaxFileSizeBytes = 20 * 1024 * 1024; // 20MB
        public static readonly string[] AllowedDocumentExtensions =
            [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
        public static readonly string[] AllowedImageExtensions =
            [".jpg", ".jpeg", ".png", ".webp"];
    }

    public class EducationRequestValidator : AbstractValidator<EducationRequest>
    {
        public EducationRequestValidator()
        {
            RuleFor(x => x.SchoolName)
                .NotEmpty().WithMessage("School/College name is required.")
                .MaximumLength(200).WithMessage("School/College name cannot exceed 200 characters.");

            RuleFor(x => x.PassingYear)
                .InclusiveBetween(1900, DateTime.UtcNow.Year)
                .WithMessage($"Passing year must be between 1900 and {DateTime.UtcNow.Year}.");

            RuleFor(x => x.Marks)
                .InclusiveBetween(0, 100)
                .WithMessage("Marks must be between 0 and 100.");
        }
    }

    public class ExperienceRequestValidator : AbstractValidator<ExperienceRequest>
    {
        public ExperienceRequestValidator()
        {
            RuleFor(x => x.CompanyName)
                .NotEmpty().WithMessage("Company name is required.")
                .MaximumLength(200).WithMessage("Company name cannot exceed 200 characters.");

            RuleFor(x => x.Role)
                .NotEmpty().WithMessage("Role is required.")
                .MaximumLength(100).WithMessage("Role cannot exceed 100 characters.");

            RuleFor(x => x.FromDate)
                .NotEmpty().WithMessage("From date is required.")
                .LessThanOrEqualTo(DateTime.UtcNow)
                .WithMessage("From date cannot be in the future.");

            RuleFor(x => x.ToDate)
                .GreaterThan(x => x.FromDate)
                .WithMessage("To date must be after From date.")
                .When(x => x.ToDate.HasValue);
        }
    }

    public class LanguageRequestValidator : AbstractValidator<LanguageRequest>
    {
        public LanguageRequestValidator()
        {
            RuleFor(x => x.Language)
                .IsInEnum().WithMessage("Invalid language selected.");

            RuleFor(x => x.Proficiency)
                .IsInEnum().WithMessage("Invalid proficiency level selected.");
        }
    }

    public class RegisterServicePartnerRequestValidator
        : AbstractValidator<RegisterServicePartnerRequest>
    {
        public RegisterServicePartnerRequestValidator()
        {

            RuleFor(x => x.FullName)
                .NotEmpty().WithMessage("Full name is required.")
                .MaximumLength(150).WithMessage("Full name cannot exceed 150 characters.")
                .Matches(@"^[a-zA-Z\s]+$")
                .WithMessage("Full name can only contain letters and spaces.");

            RuleFor(x => x.Dob)
                .NotEmpty().WithMessage("Date of birth is required.")
                .LessThan(DateTime.UtcNow.AddYears(-18))
                .WithMessage("Service partner must be at least 18 years old.")
                .GreaterThan(DateTime.UtcNow.AddYears(-100))
                .WithMessage("Please enter a valid date of birth.");

            RuleFor(x => x.Gender)
                .IsInEnum().WithMessage("Please select a valid gender.");

            RuleFor(x => x.Mobile)
                .NotEmpty().WithMessage("Mobile number is required.")
                .Matches(@"^\d{10}$")
                .WithMessage("Please enter a valid 10-digit mobile number.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("Please enter a valid email address.")
                .MaximumLength(150).WithMessage("Email cannot exceed 150 characters.");

            RuleFor(x => x.ServiceTypeId)
                .GreaterThan(0).WithMessage("Please select a service type (Applying For).");

            RuleFor(x => x.PermanentAddress)
                .NotEmpty().WithMessage("Permanent address is required.")
                .MaximumLength(300).WithMessage("Permanent address cannot exceed 300 characters.");

            RuleFor(x => x.ResidentialAddress)
                .MaximumLength(300).WithMessage("Residential address cannot exceed 300 characters.")
                .When(x => !string.IsNullOrEmpty(x.ResidentialAddress));

            RuleFor(x => x.ProfileImage)
                .Must(file => file == null || file.Length <= FileConfig.MaxFileSizeBytes)
                .WithMessage("Profile image must not exceed 20MB.")
                .Must(file =>
                {
                    if (file == null) return true;
                    var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
                    return FileConfig.AllowedImageExtensions.Contains(ext);
                })
                .WithMessage("Profile image must be JPG, JPEG, PNG, or WEBP.");

            RuleFor(x => x.Educations)
                .NotEmpty().WithMessage("At least 1 educational entry is required.")
                .Must(e => e.Count <= 10).WithMessage("Maximum 10 education entries allowed.");

            RuleForEach(x => x.Educations)
                .SetValidator(new EducationRequestValidator());

            RuleForEach(x => x.Experiences)
                .SetValidator(new ExperienceRequestValidator());

            RuleFor(x => x.SkillCategoryIds)
                .NotEmpty().WithMessage("At least 1 skill/expertise is required.")
                .Must(ids => ids.All(id => id > 0))
                .WithMessage("Invalid skill selected.");

            RuleFor(x => x.ServiceSubCategoryIds)
                .NotEmpty().WithMessage("At least 1 service offered is required.")
                .Must(ids => ids.All(id => id > 0))
                .WithMessage("Invalid service selected.");

            RuleFor(x => x.Languages)
                .NotEmpty().WithMessage("At least 1 language is required.")
                .Must(l => l.Count <= 10).WithMessage("Maximum 10 language entries allowed.");

            RuleForEach(x => x.Languages)
                .SetValidator(new LanguageRequestValidator());

            RuleFor(x => x.Languages)
                .Must(langs =>
                {
                    var duplicates = langs.GroupBy(l => l.Language).Any(g => g.Count() > 1);
                    return !duplicates;
                })
                .WithMessage("Duplicate languages are not allowed.");

            RuleFor(x => x.Documents)
                .NotEmpty()
                .WithMessage("At least 1 document is required (Resume, Experience letter, etc.).")
                .Must(docs => docs.Count <= 10).WithMessage("Maximum 10 documents allowed.");

            RuleForEach(x => x.Documents)
                .Must(file => file.Length > 0).WithMessage("Document file cannot be empty.")
                .Must(file => file.Length <= FileConfig.MaxFileSizeBytes)
                .WithMessage("Each document must not exceed 20MB.")
                .Must(file =>
                {
                    var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
                    return FileConfig.AllowedDocumentExtensions.Contains(ext);
                })
                .WithMessage("Documents must be PDF, DOC, DOCX, JPG, JPEG, or PNG.");
        }
    }
}