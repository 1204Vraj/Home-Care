namespace HomeCare.API.Common.Constants
{
    public static class AdminProfileConstants
    {
        public const int OtpExpiryMinutes = 10;
        public const long MaxPhotoSizeBytes = 2 * 1024 * 1024; // 2 MB
        public static readonly string[] AllowedPhotoExtensions = [".jpg", ".jpeg", ".png"];
        public const string PhotoDirectory = "profile";
        public const string PhotoUrlPrefix = "/profile/";
    }
}