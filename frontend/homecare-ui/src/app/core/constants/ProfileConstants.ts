export const ProfileConstants = {
  Photo: {
    AllowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png'] as const,
    AllowedExtensions: '.jpg,.jpeg,.png',
    MaxSizeBytes: 2 * 1024 * 1024, 
  },
} as const;