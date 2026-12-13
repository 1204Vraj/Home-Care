using System.ComponentModel.DataAnnotations;
using HomeCare.API.Models.Enums;
namespace HomeCare.API.Models.DTOs
{
    public class LanguageRequest
    {
        [Required(ErrorMessage = "Language is required.")]
        public Language Language { get; set; }

        [Required(ErrorMessage = "Proficiency level is required.")]
        public Proficiency Proficiency { get; set; }
    }
}