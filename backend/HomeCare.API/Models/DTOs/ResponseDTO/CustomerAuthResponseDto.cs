namespace HomeCare.API.Models.DTOs.ResponseDTO
{
    public class CustomerAuthResponseDto
    {
        public required CustomerUserDto User { get; set; }

        /// <summary>
        /// JWT access token returned in body so Angular can store and send as Bearer header.
        /// Token is also set as HttpOnly cookie for fallback browser flows.
        /// </summary>
        public string Token { get; set; } = string.Empty;
    }
}
