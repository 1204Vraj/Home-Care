using System.Text;
using System.Text.Json.Serialization;
using FluentValidation;
using System.Threading.RateLimiting;
using HomeCare.API.Common.Settings;
using HomeCare.API.Data;
using HomeCare.API.Data.Repositories;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Data.UnitOfWork;
using HomeCare.API.Helpers.Constants;
using HomeCare.API.Hubs;
using HomeCare.API.Middleware;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.Validators;
using HomeCare.API.Services;
using HomeCare.API.Services.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();

// Rate Limiting to prevent too many API calls
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("fixed", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString(),
            factory: partition => new FixedWindowRateLimiterOptions
            {
                AutoReplenishment = true,
                PermitLimit = 100, // Max 100 requests
                Window = TimeSpan.FromMinutes(1) // Per 1 minute
            }));
});

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = FileConstants.MaxFileUploadSize;
});

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "HomeCare.API", Version = "v1" });

    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Enter JWT Bearer token",
        }
    );

    options.AddSecurityRequirement(
        new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer",
                    },
                },
                new List<string>()
            },
        }
    );
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options
        .UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
        .UseSnakeCaseNamingConvention()
);

builder.Services.AddAutoMapper(typeof(Program).Assembly);

builder.Services.AddScoped<
    IValidator<RegisterServicePartnerRequest>,
    RegisterServicePartnerRequestValidator
>();

builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IServiceTypeRepository, ServiceTypeRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ISubCategoryRepository, SubCategoryRepository>();
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<IServiceRepository, ServiceRepository>();
builder.Services.AddScoped<IPasswordResetRepository, PasswordResetRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<ICustomerOtpRepository, CustomerOtpRepository>();
builder.Services.AddScoped<IBookingRepository, BookingRepository>();
builder.Services.AddScoped<IAdminBookingRepository, AdminBookingRepository>();
builder.Services.AddScoped<IServicePartnerRepository, ServicePartnerRepository>();
builder.Services.AddScoped<IPaymentRepository, PaymentRepository>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();

builder.Services.AddScoped(typeof(IGenericService<>), typeof(GenericService<>));
builder.Services.AddScoped<IOfferService, OfferService>();
builder.Services.AddScoped<IServiceTypeService, ServiceTypeService>();
builder.Services.AddScoped<IImageService, ImageService>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<ISubCategoryService, SubCategoryService>();
builder.Services.AddScoped<IAdminProfileService, AdminProfileService>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<IAdminEmailService, AdminEmailService>();
builder.Services.AddScoped<IPasswordResetService, PasswordResetService>();
builder.Services.AddScoped<IAddressService, AddressService>();
builder.Services.AddScoped<IServiceService, ServiceService>();
builder.Services.AddScoped<IPaymentTransactionService, PaymentTransactionService>();

// ── NEW ───────────────────────────────────────────────────────────────────────
builder.Services.AddScoped<IAdminService, AdminService>();
builder.Services.AddScoped<IBookingService, BookingService>();
builder.Services.AddScoped<IPaymentService, PaymentService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IAddressService, AddressService>();
builder.Services.AddScoped<IContactService, ContactService>();
builder.Services.AddScoped<IAdminCustomerService, AdminCustomerService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();

// Register Auth Related Services
builder.Services.AddScoped<IAdminBookingService, AdminBookingService>();
builder.Services.AddScoped<IPaymentTransactionService, PaymentTransactionService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IServicePartnerService, ServicePartnerService>();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddSingleton<PasswordService>();
builder.Services.AddScoped<IAdminServicePartnerService, AdminServicePartnerService>();

//For BookingMangment
builder.Services.AddScoped<ISlotService, SlotService>();
builder.Services.AddHostedService<SlotReservationCleanupService>();

// Register Customer Auth Services
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<ICustomerOtpRepository, CustomerOtpRepository>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IBookingNotificationService, BookingNotificationService>();

builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
 
builder.Services.AddHttpContextAccessor();

var jwtSettings = builder.Configuration.GetSection("JwtSettings");

builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("Smtp"));

builder
    .Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = "AdminScheme";
        options.DefaultChallengeScheme = "AdminScheme";
    })
    .AddJwtBearer(
        "AdminScheme",
        options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(jwtSettings["Key"]!)
                ),
            };

            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {

                    context.Token = context.Request.Cookies[AuthConstants.AdminAccessTokenCookie];


                    string? accessToken = context.Request.Query["access_token"];
                    PathString path = context.HttpContext.Request.Path;
                    if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                    {
                        context.Token = accessToken;
                    }

                    return Task.CompletedTask;
                },
            };
            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    context.Token = context.Request.Cookies[AuthConstants.AdminAccessTokenCookie];
                    return Task.CompletedTask;
                },
            };
        }
    )
    .AddJwtBearer(
        "CustomerScheme",
        options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(jwtSettings["Key"]!)
                ),
            };
            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    // Prefer Bearer header (Angular sends token here after login)
                    var authHeader = context.Request.Headers["Authorization"].ToString();
                    if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
                    {
                        context.Token = authHeader.Substring("Bearer ".Length).Trim();
                    }
                    else
                    {
                        // Fallback to cookie (browser cookie-based flow)
                        context.Token = context.Request.Cookies[AuthConstants.AccessTokenCookie];
                    }
                    return Task.CompletedTask;
                },
            };
        }
    );

// Authorization — Two named policies
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(
    AuthConstants.PolicyTypeAdminOrCustomer,
    policy =>
        policy
            .AddAuthenticationSchemes("AdminScheme", "CustomerScheme")
            .RequireAuthenticatedUser()
    );

    options.AddPolicy(
        AuthConstants.PolicyTypeAdmin,
        policy =>
            policy
                .AddAuthenticationSchemes("AdminScheme")
                .RequireAuthenticatedUser()
                .RequireRole("Admin")
    );

    options.AddPolicy(
        AuthConstants.PolicyTypeCustomer,
        policy =>
            policy
                .AddAuthenticationSchemes("CustomerScheme")
                .RequireAuthenticatedUser()
                .RequireRole("Customer")
    );
});

//CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowAngular",
        policy =>
        {
            policy
                .WithOrigins("http://localhost:4200")
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        }
    );
});

var app = builder.Build();

QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseDeveloperExceptionPage();
app.UseHttpsRedirection();
app.UseCors("AllowAngular");
app.UseStaticFiles();
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseRateLimiter(); 
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers().RequireRateLimiting("fixed");
app.MapHub<BookingHub>("/hubs/booking");
app.Run();
