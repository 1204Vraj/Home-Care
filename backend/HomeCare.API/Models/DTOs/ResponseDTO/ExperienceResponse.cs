namespace HomeCare.API.Models.DTOs
{
    public class ExperienceResponse
    {
        public int Id { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public string Duration =>
            ToDate.HasValue
                ? $"{FromDate:MMM yyyy} – {ToDate.Value:MMM yyyy}"
                : $"{FromDate:MMM yyyy} – Present";
    }
}