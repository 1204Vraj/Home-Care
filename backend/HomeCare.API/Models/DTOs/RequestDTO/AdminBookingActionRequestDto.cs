namespace HomeCare.API.Models.DTOs.RequestDTO
{
    public class CancelBookingRequestDto
    {
        public string Reason { get; set; } = string.Empty;
    }

    public class AssignExpertRequestDto
    {
        public int ExpertId { get; set; }
    }
}