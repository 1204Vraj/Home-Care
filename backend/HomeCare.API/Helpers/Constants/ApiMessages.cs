namespace HomeCare.API.Common.Constants
{
    public static class ApiMessages
    {
        public const string CreatedSuccessfully = "Created successfully";
        public const string RequestSuccessful = "Request successful";
        public const string UpdatedSuccessfully = "Updated successfully";
        public const string DeletedSuccessfully = "Deleted successfully";
        public const string Category = "Category";
        public const string SubCategory = "Sub Category";
        public const string BadRequest = "Bad request";
        public const string NotFound = "Not found";

        public static string EntityNotFound(string EntityName) => $"{EntityName} Not Found.";

        public const string ServicePartner = "Service Partner";
        public const string ServicePartnerRejectedOrPending = "Service partner is rejected or not approved yet.";

        public static string EntityDeleted(string EntityName) =>
            $"{EntityName} Deleted Successfully.";

        public static string EntityAlreadyExists(string EntityName) =>
            $"{EntityName} Already Exists.";

        public static string EntityIdInvalid(string EntityName) => $"Invalid {EntityName} Id.";

        public const string InvalidCredentials = "Invalid email or password";
        public const string InternalServerError = "Something went wrong. Please try again later.";
        public const string SubmitSuccess = "Thank you! We will get back to you shortly.";
        public const string LoginSuccessful = "Login successful";
        public const string ProfilePhotoRequired = "File required";
        public const string ProfilePhotoInvalidType =
            "Invalid file type. Only JPG, JPEG and PNG are allowed";
        public const string ProfilePhotoTooLarge = "File too large. Maximum size is 2 MB";
        public const string AdminNotFound = "Admin not found";
        public const string CurrentPasswordIncorrect = "Current password incorrect";
        public const string PasswordsDoNotMatch = "Passwords do not match";
        public const string SamePasswordNotAllowed =
            "New password must be different from current password";
        public const string EmailAlreadyInUse =
            "Email address is already in use by another account";
        public const string MobileAlreadyInUse =
            "Mobile number is already in use by another account";
        public const string MobileRequired = "Mobile number is required.";
        public const string InvalidMobile = "Please enter a valid 10-digit mobile number.";
        public const string ServicePartnerApplicationSubmitted =
            "Application submitted successfully. You will be notified once your application is reviewed.";
        public const string ContactInfoUpdated = "Contact info updated successfully";
        public const string PasswordChanged = "Password changed successfully";
        public const string PhotoUploaded = "Photo uploaded successfully";
        public const string PhotoDeleted = "Photo deleted successfully";
        public const string NoPhotoToDelete = "No profile photo to delete";

        #region Password Reset
        public const string PasswordResetEmailNotFound =
            "No account found with this email address.";
        public const string PasswordResetLinkSent =
            "Password reset link has been sent to your email.";
        public const string PasswordResetLinkInvalid = "This reset link is invalid.";
        public const string PasswordResetLinkExpired =
            "This reset link has expired. Please request a new one.";
        public const string PasswordResetLinkAlreadyUsed =
            "This reset link has already been used. Please request a new one.";
        public const string PasswordResetLinkPreviousInvalidated =
            "Your previous reset link has been invalidated. A new link has been sent to your email.";
        public const string PasswordResetSuccess = "Your password has been reset successfully.";
        public const string PasswordSameAsOld =
            "New password cannot be the same as your current password.";
        public const string PasswordMismatch = "New password and confirm password do not match.";
        #endregion Password Reset

        public const string PasswordInvalid =
            "Password must be 8–15 characters and include letters, numbers, and a special character.";
        public const string AdminCreatedSuccessfully = "Admin created successfully.";
        public const string AdminUpdatedSuccessfully = "Admin updated successfully.";
        public const string AdminDeletedSuccessfully = "Admin deleted successfully.";
        public const string AdminStatusUpdated = "Admin status updated successfully.";
        public const string WelcomeEmailSubject = "Welcome to HomeCare – Your Account Details";
        public const string WelcomeEmailBody =
            "Dear {0},<br/><br/>"
            + "Your admin account has been created successfully.<br/>"
            + "Please use the following credentials to log in:<br/><br/>"
            + "<b>Email:</b> {1}<br/>"
            + "<b>Password:</b> {2}<br/><br/>"
            + "For security, please change your password after first login.<br/><br/>"
            + "Regards,<br/>HomeCare Team";

        #region customer-auth
        public const string ErrOtpSecretNotConfigured = "OTP secret key not configured.";
        public const string ErrJwtKeyNotConfigured = "JWT Key not configured.";
        public const string ErrJwtIssuerNotConfigured = "JWT Issuer not configured.";
        public const string ErrJwtAudienceNotConfigured = "JWT Audience not configured.";
        public const string ErrSmtpEmailNotConfigured = "SMTP email not configured.";
        public const string EmailRequired = "Email is required.";
        public const string OtpRequired = "OTP is required.";
        public const string InvalidEmail = "Please enter a valid email address.";
        public const string EmailAndOtpRequired = "Email and OTP are required.";
        public const string OtpSentSuccessfully = "OTP sent successfully.";
        public const string OtpVerifiedSuccessfully = "OTP verified successfully.";
        public const string OtpDigitLimit = "OTP must be 4 digits.";
        public const string NameCharLimit = "Name must not exceed 150 characters.";
        public const string NameRequired = "Name is required.";
        public const string InvalidOrExpiredOtp = "Invalid or expired OTP. Please try again.";
        public const string InvalidOrExpiredRefreshToken = "Invalid or expired refresh token.";
        public const string TokenRefreshedSuccessfully = "Token refreshed successfully.";
        public const string LoggedOutSuccessfully = "Logged out successfully.";
        public const string CustomerNotFound = "Customer not found.";
        public const string CustomerBlocked =
            "Your account has been blocked by admin. Please contact support.";
        public const string OtpEmailSubject = "Your HomeCare OTP Code";
        public const string ProfileFetchedSuccessfully = "Profile fetched successfully.";
        public const string PhoneUpdatedSuccessfully = "Phone number updated successfully.";
        public const string OtpEmailBody =
            "Your OTP is <b>{0}</b>. It is valid for 10 minutes. Do not share it with anyone.";
        public const string ServicePartnerFetched = "Service partners fetched successfully.";
        public const string ServicePartnerStatusUpdated =
            "Service partner status updated successfully.";
        public const string ServicePartnerDeleted = "Service partner deleted successfully.";
        public const string BookingNotFound = "Booking not found.";
        public const string ExpertNotFound = "Expert not found.";

        public const string PaymentNotFound = "Payment not found.";

        #endregion customer-auth
        public const string PaymentDeleted = "Payment deleted successfully.";
        public const string PaymentFetched = "Payment details fetched successfully.";

        #region customer-management
        public const string CustomerAlreadyExists = "A customer with this email already exists.";
        public const string CustomerAdded = "Customer added successfully.";
        public const string CustomerStatusUpdated = "Customer status updated.";
        public const string CustomerDeleted = "Customer deleted successfully.";
        #endregion customer-management

        #region ServiceBooking
        public const string InvalidSlot =
            "Selected slot is no longer available. Please select another slot.";
        public const string InvalidCoupon = "Coupon code is invalid or expired.";
        public const string ServiceNotAvailable = "This service is currently unavailable.";
        public const string NoPartnerAvailable =
            "No service partner is available for the selected slot. Please choose a different time.";
        public const string SlotAlreadyReserved =
            "This slot is already reserved by another user. Please select a different slot or time.";
        public const string ReservationNotFound = "No active reservation found for this slot.";
        public const string SlotReservationExpired =
            "Your slot reservation has expired. Please select the slot again.";
        public const string SlotReleasedSuccessfully = "Slot released successfully.";
        #endregion ServiceBooking

        public const string EmptyFile = "Uploaded file is empty.";

        public const string ImageSizeExceed = "Image size must not exceed 2 MB.";

        public const string InvalidImageFormat = "Only JPG, JPEG, PNG and SVG images are allowed.";

        public const string InvalidImageContent = "Invalid image content type.";

        #region Service Partner Admin Actions
        public static string ServicePartnerAlreadyActive(string name) =>
            $"{name} is already active.";

        public static string ServicePartnerApproveOnlyPending(string status) =>
            $"Only pending applications can be approved. Current status: {status}.";

        public static string ServicePartnerApproved(string name) =>
            $"{name} has been approved and activated successfully.";

        public static string ServicePartnerRejectOnlyPending(string status) =>
            $"Only pending applications can be rejected. Current status: {status}.";

        public static string ServicePartnerRejected(string name) =>
            $"{name}'s application has been rejected.";

        public static string ServicePartnerDeactivateOnlyActive(string status) =>
            $"Only active partners can be deactivated. Current status: {status}.";

        public static string ServicePartnerDeactivated(string name) =>
            $"{name} has been deactivated.";

        public static string ServicePartnerReactivateOnlyInactive(string status) =>
            $"Only inactive partners can be reactivated. Current status: {status}.";

        public static string ServicePartnerReactivated(string name) =>
            $"{name} has been reactivated.";

        #endregion
    }
}
