export const ServiceConstants = {
  Includes: {
    MaxCount: 15,
    MaxItemLength: 100,
  },
  Excludes: {
    MaxCount: 15,
    MaxItemLength: 100,
  },
  Images: {
    MaxCount: 5,
    AllowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'] as const,
    AllowedExtensions: '.jpg,.jpeg,.png,.svg',
    MaxSizeBytes: 2 * 1024 * 1024,
    MaxSizeMB: 2,
  },
} as const;
