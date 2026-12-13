namespace HomeCare.API.Constants
{
    public static class ServiceMessages
    {
        public const string NotFound = "Service not found.";
        public const string DuplicateName =
            "Service with same name already exists for this subcategory.";
    }

    public static class ImageFolderConstants
    {
        public const string Services = "services";
    }

    public static class ServiceConstants
    {
        public static class Includes
        {
            public const int MaxCount = 15;
            public const int MaxItemLength = 100;
        }

        public static class Excludes
        {
            public const int MaxCount = 15;
            public const int MaxItemLength = 100;
        }

        public static class Images
        {
            public const int MaxCount = 5;
            public static readonly string[] AllowedMimeTypes =
            {
                "image/jpeg",
                "image/jpg",
                "image/png",
                "image/svg+xml",
            };
            public static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".svg" };
        }
    }
}
