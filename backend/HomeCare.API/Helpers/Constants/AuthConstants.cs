namespace HomeCare.API.Helpers.Constants
{
    public class AuthConstants
    {
        // --- Cookie Names ---
        public const string AccessTokenCookie = "hc_customer_token";
        public const string RefreshTokenCookie = "hc_customer_refresh_token";
        public const string RefreshTokenCookiePath = "/api/customer";
        public const string AdminAccessTokenCookie = "hc_admin_token";

        // --- JWT Claim Keys ---
        public const string ClaimName = "name";
        public const string ClaimRole = "role";
        public const string ClaimIsEmailVerified = "isEmailVerified";
        public const string ClaimRoleCustomer = "Customer";

        /// --- Authorization Policy Names ---
        public const string PolicyTypeAdmin = "Admin";
        public const string PolicyTypeCustomer = "Customer";
        public const string PolicyTypeAdminOrCustomer = "AdminOrCustomer";
    }
}