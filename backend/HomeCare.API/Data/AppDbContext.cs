using HomeCare.API.Models.Common;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Enums;
using Microsoft.EntityFrameworkCore;

namespace HomeCare.API.Data
{
    public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
    {
        public required DbSet<Offer> Offers { get; set; }
        public required DbSet<Admin> Admins { get; set; }
        public required DbSet<ContactUs> ContactUs { get; set; }

        public required DbSet<ServiceType> ServiceTypes { get; set; }
        public required DbSet<Category> Categories { get; set; }
        public required DbSet<SubCategory> SubCategories { get; set; }

        public required DbSet<PasswordResetToken> PasswordResetTokens { get; set; }
        public required DbSet<Service> Services { get; set; }
        public required DbSet<ServiceImage> ServiceImages { get; set; }
        public required DbSet<Customer> Customers { get; set; }
        public required DbSet<CustomerOtp> CustomerOtps { get; set; }
        public required DbSet<Address> Addresses { get; set; }
        public required DbSet<ServicePartner> ServicePartners { get; set; }
        public required DbSet<ServicePartnerEducation> ServicePartnerEducations { get; set; }
        public required DbSet<ServicePartnerExperience> ServicePartnerExperiences { get; set; }
        public required DbSet<ServicePartnerSkill> ServicePartnerSkills { get; set; }
        public required DbSet<ServicePartnerService> ServicePartnerServices { get; set; }
        public required DbSet<ServicePartnerLanguage> ServicePartnerLanguages { get; set; }
        public required DbSet<ServicePartnerDocument> ServicePartnerDocuments { get; set; }

        public required DbSet<Booking> Bookings { get; set; }
        public required DbSet<Payment> Payments { get; set; }

        public required DbSet<CustomerOfferUsage> CustomerOfferUsages { get; set; }

        public required DbSet<SlotReservation> SlotReservations { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Offer>(entity =>
            {
                entity.ToTable("offers");

                entity.Property(o => o.Id).HasColumnName("id");

                entity.Property(o => o.Code).HasColumnName("code").HasMaxLength(50).IsRequired();

                entity
                    .Property(o => o.CodeDescription)
                    .HasColumnName("code_description")
                    .HasMaxLength(255)
                    .IsRequired();

                entity
                    .Property(o => o.DiscountPercent)
                    .HasColumnName("discount_percent")
                    .HasColumnType("decimal(5,2)")
                    .IsRequired();

                entity
                    .Property(o => o.AppliedCount)
                    .HasColumnName("applied_count")
                    .HasDefaultValue(0);

                entity.Property(o => o.IsActive).HasColumnName("is_active").HasDefaultValue(true);

                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.HasIndex(o => o.Code).IsUnique().HasDatabaseName("ux_offers_code");
            });

            modelBuilder.Entity<Admin>(entity =>
            {
                entity.ToTable("admins");

                entity.Property(a => a.FirstName).HasMaxLength(50).IsRequired();

                entity.Property(a => a.LastName).HasMaxLength(50).IsRequired();

                entity.Property(a => a.Email).HasMaxLength(255).IsRequired();

                entity.Property(a => a.PasswordHash).HasMaxLength(255).IsRequired();

                entity.Property(a => a.PasswordSalt).HasMaxLength(255).IsRequired();

                entity.Property(a => a.Address).HasMaxLength(100).IsRequired();

                entity.Property(a => a.MobileNumber).HasMaxLength(10).IsRequired();

                entity.Property(a => a.Role).HasMaxLength(50).IsRequired().HasDefaultValue("Admin");

                entity.Property(a => a.ProfilePictureUrl).HasMaxLength(500);

                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.HasIndex(a => a.Email).IsUnique();

                entity.HasIndex(a => a.MobileNumber).IsUnique();
            });

            modelBuilder.Entity<ContactUs>(entity =>
            {
                entity.ToTable("contact_us");

                entity.Property(o => o.Id).HasColumnName("id");

                entity.Property(o => o.FirstName).HasColumnName("FirstName").IsRequired();

                entity.Property(o => o.LastName).HasColumnName("LastName").IsRequired();

                entity.Property(o => o.Email).HasColumnName("Email").IsRequired();

                entity.Property(o => o.Phone).HasColumnName("Phone").IsRequired();

                entity.Property(o => o.Message).HasColumnName("Message").IsRequired();

                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();
            });

            modelBuilder.Entity<ServiceType>(entity =>
            {
                entity.ToTable("service_types");


                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.Property(st => st.Name).IsRequired().HasMaxLength(100);

                entity.Property(st => st.ImagePath).HasMaxLength(500).IsRequired(false);

                entity.Property(st => st.IsActive).IsRequired().HasDefaultValue(true);

                entity
                    .HasMany(st => st.Categories)
                    .WithOne(c => c.ServiceType)
                    .HasForeignKey(c => c.ServiceTypeId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(st => st.Name).IsUnique();
            });

            modelBuilder.Entity<Category>(entity =>
            {
                entity.ToTable("categories");

                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.Property(c => c.Name).IsRequired().HasMaxLength(100);

                entity.Property(c => c.IsActive).IsRequired().HasDefaultValue(true);

                entity
                    .HasOne(c => c.ServiceType)
                    .WithMany(st => st.Categories)
                    .HasForeignKey(c => c.ServiceTypeId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(c => c.SubCategories)
                    .WithOne(sc => sc.Category)
                    .HasForeignKey(sc => sc.CategoryId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(c => new { c.ServiceTypeId, c.Name }).IsUnique();

                entity.HasIndex(c => c.ServiceTypeId);
            });

            modelBuilder.Entity<SubCategory>(entity =>
            {
                entity.ToTable("sub_categories");


                entity
                    .Property(o => o.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.Property(sc => sc.Name).IsRequired().HasMaxLength(100);

                entity.Property(sc => sc.IsActive).IsRequired().HasDefaultValue(true);

                entity
                    .HasOne(sc => sc.Category)
                    .WithMany(c => c.SubCategories)
                    .HasForeignKey(sc => sc.CategoryId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(sc => new { sc.CategoryId, sc.Name }).IsUnique();

                entity.HasIndex(sc => sc.CategoryId);
            });

            modelBuilder.Entity<PasswordResetToken>(entity =>
            {
                entity.ToTable("password_reset_tokens");

                entity.Property(p => p.TokenHash).HasMaxLength(128).IsRequired();

                entity
                    .Property(p => p.ExpiryTime)
                    .HasColumnType("timestamp with time zone")
                    .IsRequired();

                entity.Property(p => p.IsUsed).HasDefaultValue(false);

                entity
                    .Property(p => p.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity
                    .HasOne(p => p.Admin)
                    .WithMany()
                    .HasForeignKey(p => p.AdminId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(p => p.TokenHash).IsUnique();

                entity.HasIndex(p => p.AdminId);
            });

            modelBuilder.Entity<Service>(entity =>
            {
                entity.ToTable("services");

                entity.HasKey(s => s.Id);
                entity.Property(s => s.Id).ValueGeneratedOnAdd();

                entity.Property(s => s.ServiceName).HasMaxLength(255).IsRequired();

                entity.HasIndex(s => new { s.ServiceName, s.ServiceSubCategoryId }).IsUnique();
                entity.HasIndex(s => s.ServiceSubCategoryId);
                entity.Property(s => s.DurationMinutes).IsRequired();

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint("ck_services_duration_positive", "duration_minutes > 0");
                    t.HasCheckConstraint("ck_services_price_positive", "price > 0");
                    t.HasCheckConstraint(
                        "ck_services_commission_range",
                        "commission >= 0 AND commission <= 100"
                    );
                });

                entity.Property(s => s.Price).HasColumnType("decimal(10,2)").IsRequired();

                entity.Property(s => s.Commission).HasColumnType("decimal(5,2)").IsRequired();

                entity
                    .Property(s => s.ServiceIncludes)
                    .HasColumnType("text[]")
                    .HasDefaultValueSql("'{}'");

                entity
                    .Property(s => s.ServiceExcludes)
                    .HasColumnType("text[]")
                    .HasDefaultValueSql("'{}'");

                entity.Property(s => s.ServiceSubCategoryId).IsRequired();

                entity
                    .HasOne(s => s.SubCategory)
                    .WithMany(sc => sc.Services)
                    .HasForeignKey(s => s.ServiceSubCategoryId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity
                    .HasMany(s => s.ServiceImages)
                    .WithOne(si => si.Service)
                    .HasForeignKey(si => si.ServiceId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<ServiceImage>(entity =>
            {
                entity.ToTable("service_images");

                entity.HasKey(si => si.Id);
                entity.Property(si => si.Id).ValueGeneratedOnAdd();

                entity.Property(si => si.ImageUrl).IsRequired();

                entity.Property(si => si.ServiceId).IsRequired();

                entity.Property(si => si.SortOrder).HasDefaultValue(0);

                entity.ToTable(t =>
                    t.HasCheckConstraint(
                        "ck_service_images_sort_order_non_negative",
                        "sort_order >= 0"
                    )
                );

                entity.HasIndex(si => new { si.ServiceId, si.SortOrder });

                entity
                    .HasOne(si => si.Service)
                    .WithMany(s => s.ServiceImages)
                    .HasForeignKey(si => si.ServiceId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Customer>(entity =>
            {
                entity.ToTable("customers");
                entity.Property(c => c.Email).IsRequired().HasMaxLength(255);
                entity.Property(c => c.Name).HasMaxLength(150);
                entity
                    .Property(c => c.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();
                entity.HasIndex(c => c.Email).IsUnique();
            });

            modelBuilder.Entity<CustomerOtp>(entity =>
            {
                entity.ToTable("customer_otps");
                entity.Property(o => o.Email).IsRequired();
                entity.Property(o => o.Code).IsRequired().HasMaxLength(64);
                entity.Property(o => o.RefreshTokenHash).HasMaxLength(64);
                entity.Property(o => o.CreatedAt).HasColumnType("timestamp with time zone");
                entity.Property(o => o.ExpiryAt).HasColumnType("timestamp with time zone");
                entity
                    .Property(o => o.RefreshTokenExpiryAt)
                    .HasColumnType("timestamp with time zone");
            });

            modelBuilder.Entity<Address>(entity =>
            {
                entity.ToTable("address");

                entity.Property(a => a.Id).HasColumnName("id");
                entity.HasQueryFilter(a => !a.IsDeleted);

                entity.Property(a => a.CustomerId).HasColumnName("customer_id").IsRequired();

                entity
                    .Property(a => a.AddressLine)
                    .HasColumnName("address_line")
                    .HasMaxLength(255)
                    .IsRequired();

                entity.Property(a => a.City).HasColumnName("city").HasMaxLength(100);

                entity.Property(a => a.State).HasColumnName("state").HasMaxLength(100);

                entity.Property(a => a.Country).HasColumnName("country").HasMaxLength(100);

                entity.Property(a => a.ZipCode).HasColumnName("zip_code").HasMaxLength(20);

                entity.Property(a => a.Latitude).HasColumnName("latitude");

                entity.Property(a => a.Longitude).HasColumnName("longitude");

                entity
                    .Property(a => a.HouseNumber)
                    .HasColumnName("house_number")
                    .HasMaxLength(100)
                    .IsRequired();

                entity.Property(a => a.Landmark).HasColumnName("landmark").HasMaxLength(200);

                entity
                    .Property(a => a.Label)
                    .HasColumnName("label")
                    .HasConversion<int>()
                    .HasDefaultValue(AddressLabel.Home);

                entity.Property(a => a.SaveAs).HasColumnName("save_as").HasMaxLength(100);

                entity
                    .HasOne(a => a.Customer)
                    .WithMany()
                    .HasForeignKey(a => a.CustomerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .Property(a => a.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();
            });

            modelBuilder.Entity<Booking>(entity =>
            {
                entity.ToTable("bookings");

                entity.HasKey(b => b.Id);
                entity.Property(b => b.Id).ValueGeneratedOnAdd();

                entity.Property(b => b.ServiceId).IsRequired();
                entity.Property(b => b.CustomerId).IsRequired();

                entity
                    .Property(b => b.SlotDate)
                    .HasColumnName("slot_date")
                    .HasColumnType("date")
                    .IsRequired();

                entity
                    .Property(b => b.SlotTime)
                    .HasColumnName("slot_time")
                    .HasColumnType("time")
                    .IsRequired();

                entity.Property(b => b.AddressId).HasColumnName("address_id").IsRequired();

                entity
                    .Property(b => b.AddressLine)
                    .HasColumnName("address_line")
                    .HasMaxLength(255)
                    .IsRequired();

                entity
                    .Property(b => b.HouseNumber)
                    .HasColumnName("house_number")
                    .HasMaxLength(100)
                    .IsRequired();

                entity.Property(b => b.Landmark).HasColumnName("landmark").HasMaxLength(200);

                entity.Property(b => b.City).HasColumnName("city").HasMaxLength(100);

                entity.Property(b => b.State).HasColumnName("state").HasMaxLength(100);

                entity.Property(b => b.Country).HasColumnName("country").HasMaxLength(100);

                entity.Property(b => b.ZipCode).HasColumnName("zip_code").HasMaxLength(20);

                entity
                    .Property(b => b.ServicePrice)
                    .HasColumnName("service_price")
                    .HasColumnType("decimal(10,2)")
                    .IsRequired();

                entity
                    .Property(b => b.TaxAmount)
                    .HasColumnName("tax_amount")
                    .HasColumnType("decimal(10,2)")
                    .IsRequired();

                entity
                    .Property(b => b.DiscountAmount)
                    .HasColumnName("discount_amount")
                    .HasColumnType("decimal(10,2)")
                    .HasDefaultValue(0m);

                entity
                    .Property(b => b.TotalAmount)
                    .HasColumnName("total_amount")
                    .HasColumnType("decimal(10,2)")
                    .IsRequired();

                entity
                    .Property(b => b.DiscountPercent)
                    .HasColumnName("discount_percent")
                    .HasColumnType("decimal(5,2)");

                entity
                    .Property(b => b.AppliedCouponCode)
                    .HasColumnName("applied_coupon_code")
                    .HasMaxLength(50);

                entity.Property(b => b.OfferId).HasColumnName("offer_id");

                entity
                    .Property(b => b.BookingStatus)
                    .HasColumnName("booking_status")
                    .HasConversion<int>()
                    .HasDefaultValue(BookingStatus.Pending);

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint("ck_bookings_service_price_positive", "service_price > 0");
                    t.HasCheckConstraint("ck_bookings_total_non_negative", "total_amount >= 0");
                    t.HasCheckConstraint(
                        "ck_bookings_discount_non_negative",
                        "discount_amount >= 0"
                    );
                    t.HasCheckConstraint("ck_bookings_tax_non_negative", "tax_amount >= 0");
                });

                entity
                    .Property(b => b.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity
                    .HasOne(b => b.Service)
                    .WithMany()
                    .HasForeignKey(b => b.ServiceId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity
                    .HasOne(b => b.Customer)
                    .WithMany(c => c.Bookings)
                    .HasForeignKey(b => b.CustomerId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity
                    .HasOne(b => b.Address)
                    .WithMany()
                    .HasForeignKey(b => b.AddressId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity
                    .HasOne(b => b.Offer)
                    .WithMany()
                    .HasForeignKey(b => b.OfferId)
                    .OnDelete(DeleteBehavior.SetNull)
                    .IsRequired(false);

                entity.HasIndex(b => b.ServiceId).HasDatabaseName("ix_bookings_service_id");

                entity.HasIndex(b => b.CustomerId).HasDatabaseName("ix_bookings_customer_id");

                entity.HasIndex(b => b.BookingStatus).HasDatabaseName("ix_bookings_status");

                entity
                    .HasIndex(b => new { b.SlotDate, b.SlotTime })
                    .HasDatabaseName("ix_bookings_slot");
            });

            modelBuilder.Entity<Payment>(entity =>
            {
                entity.ToTable("payments");

                entity.HasKey(p => p.Id);
                entity.Property(p => p.Id).ValueGeneratedOnAdd();

                entity.Property(p => p.BookingId).HasColumnName("booking_id").IsRequired();

                entity
                    .Property(p => p.IdempotencyKey)
                    .HasColumnName("idempotency_key")
                    .HasColumnType("varchar(100)");

                entity
                    .HasIndex(p => p.IdempotencyKey)
                    .IsUnique()
                    .HasDatabaseName("ux_payments_idempotency_key");

                entity
                    .Property(p => p.GatewayRef)
                    .HasColumnName("gateway_ref")
                    .HasColumnType("varchar(200)")
                    .IsRequired(false);

                entity
                    .Property(p => p.PaymentMethod)
                    .HasColumnName("payment_method")
                    .HasConversion<int>()
                    .IsRequired();

                entity
                    .Property(p => p.PaymentStatus)
                    .HasColumnName("payment_status")
                    .HasConversion<int>()
                    .HasDefaultValue(PaymentStatus.Pending);

                entity
                    .Property(p => p.Amount)
                    .HasColumnName("amount")
                    .HasColumnType("decimal(10,2)")
                    .IsRequired();

                entity
                    .Property(p => p.PaidAt)
                    .HasColumnName("paid_at")
                    .HasColumnType("timestamp with time zone");

                entity
                    .Property(p => p.CreatedAt)
                    .HasColumnName("created_at")
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity
                    .Property(p => p.IsDeleted)
                    .HasColumnName("is_deleted")
                    .HasDefaultValue(false);

                entity.ToTable(t =>
                {
                    t.HasCheckConstraint("ck_payments_amount_positive", "amount > 0");
                });

                entity
                    .HasOne(p => p.Booking)
                    .WithOne(b => b.Payment)
                    .HasForeignKey<Payment>(p => p.BookingId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasIndex(p => p.BookingId)
                    .IsUnique()
                    .HasDatabaseName("ux_payments_booking_id");

                entity.HasIndex(p => p.PaymentStatus).HasDatabaseName("ix_payments_status");
            });

            modelBuilder.Entity<CustomerOfferUsage>(entity =>
            {
                entity
                    .HasIndex(x => new { x.CustomerId, x.OfferId })
                    .IsUnique()
                    .HasDatabaseName("ux_customer_offer_usages_customer_offer");

                entity
                    .HasIndex(x => x.OfferId)
                    .HasDatabaseName("ix_customer_offer_usages_offer_id");

                entity
                    .HasIndex(x => x.BookingId)
                    .IsUnique()
                    .HasDatabaseName("ux_customer_offer_usages_booking_id");

                entity
                    .Property(x => x.UsedAt)
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity
                    .HasOne(x => x.Customer)
                    .WithMany()
                    .HasForeignKey(x => x.CustomerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasOne(x => x.Offer)
                    .WithMany()
                    .HasForeignKey(x => x.OfferId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasOne(x => x.Booking)
                    .WithMany()
                    .HasForeignKey(x => x.BookingId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<SlotReservation>(entity =>
            {
                entity.ToTable("slot_reservations");

                entity.HasKey(r => r.Id);
                entity.Property(r => r.Id).ValueGeneratedOnAdd();

                entity.Property(r => r.ServiceId).HasColumnName("service_id").IsRequired();

                entity.Property(r => r.CustomerId).HasColumnName("customer_id").IsRequired();

                entity
                    .Property(r => r.SlotDate)
                    .HasColumnName("slot_date")
                    .HasColumnType("date")
                    .IsRequired();

                entity
                    .Property(r => r.SlotTime)
                    .HasColumnName("slot_time")
                    .HasColumnType("time")
                    .IsRequired();

                entity
                    .Property(r => r.ExpiresAt)
                    .HasColumnName("expires_at")
                    .HasColumnType("timestamp with time zone")
                    .IsRequired();

                entity
                    .Property(r => r.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity
                    .HasOne(r => r.Service)
                    .WithMany()
                    .HasForeignKey(r => r.ServiceId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasOne(r => r.Customer)
                    .WithMany()
                    .HasForeignKey(r => r.CustomerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasIndex(r => new
                    {
                        r.ServiceId,
                        r.SlotDate,
                        r.SlotTime,
                        r.CustomerId,
                    })
                    .IsUnique()
                    .HasDatabaseName("ux_slot_reservations_customer_slot");

                entity
                    .HasIndex(r => new
                    {
                        r.ServiceId,
                        r.SlotDate,
                        r.SlotTime,
                    })
                    .HasDatabaseName("ix_slot_reservations_slot");

                entity
                    .HasIndex(r => r.ExpiresAt)
                    .HasDatabaseName("ix_slot_reservations_expires_at");
            });

            modelBuilder.Entity<ServicePartner>(entity =>
            {
                entity.ToTable("service_partners");

                entity.Property(sp => sp.FullName).IsRequired().HasMaxLength(150);
                entity.Property(sp => sp.Mobile).IsRequired().HasMaxLength(15);
                entity.Property(sp => sp.Email).IsRequired().HasMaxLength(150);

                entity.Property(sp => sp.PermanentAddress).IsRequired().HasMaxLength(300);
                entity.Property(sp => sp.ResidentialAddress).HasMaxLength(300);

                entity.Property(sp => sp.ProfileImageUrl).HasMaxLength(500);
                entity
                    .Property(sp => sp.Status)
                    .HasConversion<int>()
                    .HasDefaultValue(PartnerStatus.Pending);

                entity
                    .Property(sp => sp.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();

                entity.HasIndex(sp => sp.Email).IsUnique();
                entity.HasIndex(sp => sp.ExternalId).IsUnique();

                entity
                    .HasOne(sp => sp.ServiceType)
                    .WithMany()
                    .HasForeignKey(sp => sp.ServiceTypeId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity
                    .HasMany(sp => sp.Educations)
                    .WithOne(e => e.ServicePartner)
                    .HasForeignKey(e => e.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(sp => sp.Experiences)
                    .WithOne(e => e.ServicePartner)
                    .HasForeignKey(e => e.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(sp => sp.Skills)
                    .WithOne(s => s.ServicePartner)
                    .HasForeignKey(s => s.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(sp => sp.Services)
                    .WithOne(s => s.ServicePartner)
                    .HasForeignKey(s => s.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(sp => sp.Languages)
                    .WithOne(l => l.ServicePartner)
                    .HasForeignKey(l => l.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity
                    .HasMany(sp => sp.Documents)
                    .WithOne(d => d.ServicePartner)
                    .HasForeignKey(d => d.ServicePartnerId)
                    .OnDelete(DeleteBehavior.Cascade);
            });
            modelBuilder.Entity<ServicePartnerEducation>(entity =>
            {
                entity.ToTable("service_partner_educations");
                entity.Property(e => e.SchoolName).IsRequired().HasMaxLength(200);

                entity.Property(e => e.Marks).HasColumnType("decimal(5,2)");

                entity
                    .Property(e => e.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();
            });
            modelBuilder.Entity<ServicePartnerExperience>(entity =>
            {
                entity.ToTable("service_partner_experiences");
                entity.Property(e => e.CompanyName).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Role).IsRequired().HasMaxLength(100);
                entity
                    .Property(e => e.FromDate)
                    .HasColumnType("timestamp with time zone")
                    .IsRequired();

                entity.Property(e => e.ToDate).HasColumnType("timestamp with time zone");
                entity
                    .Property(e => e.CreatedAt)
                    .HasColumnType("timestamp with time zone")
                    .HasDefaultValueSql("CURRENT_TIMESTAMP")
                    .ValueGeneratedOnAdd();
            });
            modelBuilder.Entity<ServicePartnerSkill>(entity =>
            {
                entity.ToTable("service_partner_skills");
                entity.HasIndex(s => new { s.ServicePartnerId, s.CategoryId }).IsUnique();
                entity
                    .HasOne(s => s.Category)
                    .WithMany()
                    .HasForeignKey(s => s.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
            modelBuilder.Entity<ServicePartnerService>(entity =>
            {
                entity.ToTable("service_partner_services");
                entity.HasIndex(s => new { s.ServicePartnerId, s.SubCategoryId }).IsUnique();
                entity
                    .HasOne(s => s.SubCategory)
                    .WithMany()
                    .HasForeignKey(s => s.SubCategoryId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
            modelBuilder.Entity<ServicePartnerLanguage>(entity =>
            {
                entity.ToTable("service_partner_languages");
                entity.Property(l => l.Language).IsRequired();
                entity.Property(l => l.Proficiency).IsRequired();
                entity.HasIndex(l => new { l.ServicePartnerId, l.Language }).IsUnique();
            });
            modelBuilder.Entity<ServicePartnerDocument>(entity =>
            {
                entity.ToTable("service_partner_documents");
                entity.Property(d => d.FileName).IsRequired().HasMaxLength(255);
                entity.Property(d => d.FilePath).IsRequired();
            });
        }

        public override async Task<int> SaveChangesAsync(
            CancellationToken cancellationToken = default
        )
        {
            foreach (var entry in ChangeTracker.Entries<BaseEntity>())
            {
                if (entry.State == EntityState.Added && entry.Entity.CreatedAt == default)
                {
                    entry.Entity.CreatedAt = DateTime.UtcNow;
                }

                if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedAt = DateTime.UtcNow;
                }
            }

            foreach (var entry in ChangeTracker.Entries<Offer>())
            {
                if (entry.State == EntityState.Added || entry.State == EntityState.Modified)
                {
                    entry.Entity.Code = entry.Entity.Code.ToUpper();
                }
            }

            return await base.SaveChangesAsync(cancellationToken);
        }
    }
}
