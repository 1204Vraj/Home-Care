using HomeCare.API.Models.Enums;

namespace HomeCare.API.Models.Request
{
    public class ToggleServicePartnerRequest
    {
        public PartnerStatus Status { get; set; }
    }
}