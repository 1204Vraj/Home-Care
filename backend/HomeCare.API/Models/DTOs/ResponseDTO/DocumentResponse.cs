namespace HomeCare.API.Models.DTOs
{
    public class DocumentResponse
    {
        public int Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string FileUrl { get; set; } = string.Empty;
    }
}