namespace HomeCare.API.Models.DTOs
{
    public class LanguageResponse
    {
        public int Id { get; set; }
        public string Language { get; set; } = string.Empty;
        public string Proficiency { get; set; } = string.Empty;
    }
}