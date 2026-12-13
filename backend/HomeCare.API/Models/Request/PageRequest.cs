using HomeCare.API.Common.Constants;

namespace HomeCare.API.Models.Request
{
    public class PageRequest
    {
        public int PageNumber { get; set; }
        public int PageSize { get; set; }

        public string? SortBy { get; set; }
        public string? SortDirection { get; set; } = SystemConstants.Asc;
        //check validation for all fields
        public string? Search { get; set; }
    }
}