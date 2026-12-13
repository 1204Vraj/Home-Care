namespace HomeCare.API.Common.Constants
{
    public static class SystemConstants
    {
        #region SortDirection
        public const string Asc = "asc";
        public const string Desc = "desc";
        #endregion SortDirection

        #region Offer
        public const string Offer = "Offer";
        public const string Coupon = "Coupon";
        #endregion Offer

        #region Customer-auth
        // --- Config Keys ---
        public const string OtpSecretKey = "OtpSettings:SecretKey";
        public const string JwtSettingsSection = "JwtSettings";
        public const string JwtKey = "Key";
        public const string JwtIssuer = "Issuer";
        public const string JwtAudience = "Audience";
        public const string JwtDurationInMinutes = "DurationInMinutes";
        public const string JwtRefreshExpiry = "RefreshExpiryMinutes";
        public const string SmtpSection = "Smtp";
        public const string SmtpHost = "Host";
        public const string SmtpPort = "Port";
        public const string SmtpEmail = "Email";
        public const string SmtpPassword = "Password";
        public const string SmtpSenderName = "SenderName";

        // --- Default Values ---
        public const string DefaultJwtExpiry = "10";
        public const string DefaultRefreshExpiry = "1440";
        public const string DefaultSmtpPort = "587";

        #endregion Customer-auth

        #region PasswordReset
        public const int PasswordResetTokenExpiryMinutes = 10;
        public const string PasswordResetEmailFolder = "EmailTemplates";
        public const string PasswordResetEmailTemplateName = "PasswordResetEmailTemplate.html";
        public const string PasswordResetEmailSubject = "HomeCare - Password Reset Request";
        public const string PasswordResetEmailPlaceholderName = "{{AdminName}}";
        public const string PasswordResetEmailPlaceholderLink = "{{ResetLink}}";
        public const string PasswordResetEmailPlaceholderExpiry = "{{ExpiryMinutes}}";
        public const string PasswordResetFrontendPath = "reset-password";

        public const string PasswordResetEmailTemplatePath =
            "Helpers/EmailTemplates/PasswordResetEmailTemplate.html";
        #endregion PasswordReset

        #region ServiceBooking
        public const string Service = "Service";
        public const string Address = "Address";
        public const string Booking = "Booking";

        public const string SlotReservation = "Slot Reservation";

        #endregion ServiceBooking
    }
}