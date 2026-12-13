namespace HomeCare.API.Models.DTOs
{
    public class EducationResponse
    {
        public int Id { get; set; }
        public string SchoolName { get; set; } = string.Empty;
        public int PassingYear { get; set; }
        public decimal Marks { get; set; }
    }
}