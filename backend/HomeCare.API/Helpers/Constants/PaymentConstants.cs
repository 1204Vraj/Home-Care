namespace HomeCare.API.Helpers.Constants
{
    public static class PaymentConstants
    {
        public const string StripeSecretKeyConfig = "Stripe:SecretKey";
        public const string StripeWebhookSecretConfig = "Stripe:WebhookSecret";

        public const string CurrencyUsd = "usd";
        public const string PaymentMethodCard = "card";
        public const string StripeStatusSucceeded = "succeeded";
        public const string StripeSignatureHeader = "Stripe-Signature";
        public const string IdempotencyKeyPrefix = "booking-";

        public const string MetaBookingId = "booking_id";
        public const string MetaCustomerId = "customer_id";

        public const string EventPaymentSucceeded = "payment_intent.succeeded";
        public const string EventPaymentFailed = "payment_intent.payment_failed";

        public const string PaymentIntentCreated = "Payment intent created successfully.";
        public const string PaymentConfirmed = "Payment confirmed successfully.";
        public const string SwitchedToCash = "Switched to Cash. Booking confirmed.";
        public const string AlreadyConfirmed = "Payment already confirmed.";
        public const string PaymentSuccessful = "Payment successful. Booking confirmed.";
        public const string SwitchedToCashDetail = "Switched to Cash. Booking confirmed. Payment due on service day.";

        public const string StripeKeyNotConfigured = "Stripe:SecretKey is not configured.";
        public const string AlreadyPaid = "This booking has already been paid.";
        public const string AlreadyPaidNoSwitch = "This booking has already been paid. Cannot switch to Cash.";
        public const string CashBookingNoCard = "This booking uses Cash payment. No card payment required.";
        public const string PaymentNotFound = "Payment record not found for this booking.";
        public const string AccessDenied = "You do not have access to this booking.";
        public const string MissingStripeSignature = "Missing Stripe-Signature header.";

        public const string LogMissingSignature = "Stripe webhook received without Stripe-Signature header.";

        public const string StripeStatusCancelled = "canceled";
        public const string StripeCancelReason = "abandoned";
        public const string DefaultPaymentType = "Service Payment";
        public const string PaymentMethodCash = "Cash";
        public const string PaymentMethodCardDisplay = "Card";
        public const string NotApplicable = "N/A";
    }
}