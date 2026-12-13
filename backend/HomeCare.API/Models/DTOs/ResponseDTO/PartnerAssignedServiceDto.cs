namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class PartnerAssignedServiceDto
    {
        public int BookingId { get; set; }
        public string ServiceName { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public DateTime SlotDate { get; set; }
        public TimeSpan SlotTime { get; set; }
        public string ServiceAddress { get; set; } = string.Empty;
        public string BookingStatus { get; set; } = string.Empty;
    }
}
