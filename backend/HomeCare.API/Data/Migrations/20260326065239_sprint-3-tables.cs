using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class sprint3tables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_bookings_services_service_id",
                table: "bookings");

            migrationBuilder.AddColumn<int>(
                name: "address_id",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "address_line",
                table: "bookings",
                type: "character varying(255)",
                maxLength: 255,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "applied_coupon_code",
                table: "bookings",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "booking_status",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "city",
                table: "bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "country",
                table: "bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "customer_id",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "discount_amount",
                table: "bookings",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "discount_percent",
                table: "bookings",
                type: "numeric(5,2)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "house_number",
                table: "bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "landmark",
                table: "bookings",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "offer_id",
                table: "bookings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "service_partner_id",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "service_price",
                table: "bookings",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<DateTime>(
                name: "slot_date",
                table: "bookings",
                type: "date",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<TimeSpan>(
                name: "slot_time",
                table: "bookings",
                type: "time",
                nullable: false,
                defaultValue: new TimeSpan(0, 0, 0, 0, 0));

            migrationBuilder.AddColumn<string>(
                name: "state",
                table: "bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "tax_amount",
                table: "bookings",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "total_amount",
                table: "bookings",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "zip_code",
                table: "bookings",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AlterColumn<double>(
                name: "longitude",
                table: "address",
                type: "double precision",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "numeric",
                oldNullable: true);

            migrationBuilder.AlterColumn<double>(
                name: "latitude",
                table: "address",
                type: "double precision",
                nullable: true,
                oldClrType: typeof(decimal),
                oldType: "numeric",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "house_number",
                table: "address",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "label",
                table: "address",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "landmark",
                table: "address",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "save_as",
                table: "address",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "payments",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    booking_id = table.Column<int>(type: "integer", nullable: false),
                    idempotency_key = table.Column<string>(type: "varchar(100)", nullable: true),
                    gateway_ref = table.Column<string>(type: "varchar(200)", nullable: true),
                    payment_method = table.Column<int>(type: "integer", nullable: false),
                    payment_status = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    amount = table.Column<decimal>(type: "numeric(10,2)", nullable: false),
                    paid_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_payments", x => x.id);
                    table.CheckConstraint("ck_payments_amount_positive", "amount > 0");
                    table.ForeignKey(
                        name: "fk_payments_bookings_booking_id",
                        column: x => x.booking_id,
                        principalTable: "bookings",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "service_partners",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    external_id = table.Column<Guid>(type: "uuid", nullable: false),
                    full_name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    dob = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    gender = table.Column<int>(type: "integer", nullable: false),
                    mobile = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: false),
                    email = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    service_type_id = table.Column<int>(type: "integer", nullable: false),
                    permanent_address = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                    residential_address = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    profile_image_url = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partners", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partners_service_types_service_type_id",
                        column: x => x.service_type_id,
                        principalTable: "service_types",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_documents",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    file_name = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    file_path = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_documents", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_documents_service_partners_service_partner_",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_educations",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    school_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    passing_year = table.Column<int>(type: "integer", nullable: false),
                    marks = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_educations", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_educations_service_partners_service_partner",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_experiences",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    company_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    role = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    from_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    to_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_experiences", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_experiences_service_partners_service_partne",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_languages",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    language = table.Column<int>(type: "integer", nullable: false),
                    proficiency = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_languages", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_languages_service_partners_service_partner_",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_services",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    sub_category_id = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_services", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_services_service_partners_service_partner_id",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_service_partner_services_sub_categories_sub_category_id",
                        column: x => x.sub_category_id,
                        principalTable: "sub_categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "service_partner_skills",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_partner_id = table.Column<int>(type: "integer", nullable: false),
                    category_id = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_partner_skills", x => x.id);
                    table.ForeignKey(
                        name: "fk_service_partner_skills_categories_category_id",
                        column: x => x.category_id,
                        principalTable: "categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_service_partner_skills_service_partners_service_partner_id",
                        column: x => x.service_partner_id,
                        principalTable: "service_partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_bookings_address_id",
                table: "bookings",
                column: "address_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_customer_id",
                table: "bookings",
                column: "customer_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_offer_id",
                table: "bookings",
                column: "offer_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_service_partner_id",
                table: "bookings",
                column: "service_partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_slot",
                table: "bookings",
                columns: new[] { "slot_date", "slot_time" });

            migrationBuilder.CreateIndex(
                name: "ix_bookings_status",
                table: "bookings",
                column: "booking_status");

            migrationBuilder.AddCheckConstraint(
                name: "ck_bookings_discount_non_negative",
                table: "bookings",
                sql: "discount_amount >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_bookings_service_price_positive",
                table: "bookings",
                sql: "service_price > 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_bookings_tax_non_negative",
                table: "bookings",
                sql: "tax_amount >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_bookings_total_non_negative",
                table: "bookings",
                sql: "total_amount >= 0");

            migrationBuilder.CreateIndex(
                name: "ix_payments_status",
                table: "payments",
                column: "payment_status");

            migrationBuilder.CreateIndex(
                name: "ux_payments_booking_id",
                table: "payments",
                column: "booking_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_payments_idempotency_key",
                table: "payments",
                column: "idempotency_key",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_documents_service_partner_id",
                table: "service_partner_documents",
                column: "service_partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_educations_service_partner_id",
                table: "service_partner_educations",
                column: "service_partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_experiences_service_partner_id",
                table: "service_partner_experiences",
                column: "service_partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_languages_service_partner_id_language",
                table: "service_partner_languages",
                columns: new[] { "service_partner_id", "language" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_services_service_partner_id_sub_category_id",
                table: "service_partner_services",
                columns: new[] { "service_partner_id", "sub_category_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_services_sub_category_id",
                table: "service_partner_services",
                column: "sub_category_id");

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_skills_category_id",
                table: "service_partner_skills",
                column: "category_id");

            migrationBuilder.CreateIndex(
                name: "ix_service_partner_skills_service_partner_id_category_id",
                table: "service_partner_skills",
                columns: new[] { "service_partner_id", "category_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partners_email",
                table: "service_partners",
                column: "email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partners_external_id",
                table: "service_partners",
                column: "external_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_service_partners_service_type_id",
                table: "service_partners",
                column: "service_type_id");

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_addresses_address_id",
                table: "bookings",
                column: "address_id",
                principalTable: "address",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_customers_customer_id",
                table: "bookings",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_offers_offer_id",
                table: "bookings",
                column: "offer_id",
                principalTable: "offers",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings",
                column: "service_partner_id",
                principalTable: "service_partners",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_services_service_id",
                table: "bookings",
                column: "service_id",
                principalTable: "services",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_bookings_addresses_address_id",
                table: "bookings");

            migrationBuilder.DropForeignKey(
                name: "fk_bookings_customers_customer_id",
                table: "bookings");

            migrationBuilder.DropForeignKey(
                name: "fk_bookings_offers_offer_id",
                table: "bookings");

            migrationBuilder.DropForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings");

            migrationBuilder.DropForeignKey(
                name: "fk_bookings_services_service_id",
                table: "bookings");

            migrationBuilder.DropTable(
                name: "payments");

            migrationBuilder.DropTable(
                name: "service_partner_documents");

            migrationBuilder.DropTable(
                name: "service_partner_educations");

            migrationBuilder.DropTable(
                name: "service_partner_experiences");

            migrationBuilder.DropTable(
                name: "service_partner_languages");

            migrationBuilder.DropTable(
                name: "service_partner_services");

            migrationBuilder.DropTable(
                name: "service_partner_skills");

            migrationBuilder.DropTable(
                name: "service_partners");

            migrationBuilder.DropIndex(
                name: "ix_bookings_address_id",
                table: "bookings");

            migrationBuilder.DropIndex(
                name: "ix_bookings_customer_id",
                table: "bookings");

            migrationBuilder.DropIndex(
                name: "ix_bookings_offer_id",
                table: "bookings");

            migrationBuilder.DropIndex(
                name: "ix_bookings_service_partner_id",
                table: "bookings");

            migrationBuilder.DropIndex(
                name: "ix_bookings_slot",
                table: "bookings");

            migrationBuilder.DropIndex(
                name: "ix_bookings_status",
                table: "bookings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_bookings_discount_non_negative",
                table: "bookings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_bookings_service_price_positive",
                table: "bookings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_bookings_tax_non_negative",
                table: "bookings");

            migrationBuilder.DropCheckConstraint(
                name: "ck_bookings_total_non_negative",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "address_id",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "address_line",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "applied_coupon_code",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "booking_status",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "city",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "country",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "customer_id",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "discount_amount",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "discount_percent",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "house_number",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "landmark",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "offer_id",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "service_partner_id",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "service_price",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "slot_date",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "slot_time",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "state",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "tax_amount",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "total_amount",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "zip_code",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "house_number",
                table: "address");

            migrationBuilder.DropColumn(
                name: "label",
                table: "address");

            migrationBuilder.DropColumn(
                name: "landmark",
                table: "address");

            migrationBuilder.DropColumn(
                name: "save_as",
                table: "address");

            migrationBuilder.AlterColumn<decimal>(
                name: "longitude",
                table: "address",
                type: "numeric",
                nullable: true,
                oldClrType: typeof(double),
                oldType: "double precision",
                oldNullable: true);

            migrationBuilder.AlterColumn<decimal>(
                name: "latitude",
                table: "address",
                type: "numeric",
                nullable: true,
                oldClrType: typeof(double),
                oldType: "double precision",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_services_service_id",
                table: "bookings",
                column: "service_id",
                principalTable: "services",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
