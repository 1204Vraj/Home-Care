using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddServiceTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "services",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    service_name = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    duration_minutes = table.Column<int>(type: "integer", nullable: false),
                    price = table.Column<decimal>(type: "numeric(10,2)", nullable: false),
                    commission = table.Column<decimal>(type: "numeric(5,2)", nullable: false),
                    service_includes = table.Column<List<string>>(type: "text[]", nullable: false),
                    service_excludes = table.Column<List<string>>(type: "text[]", nullable: false),
                    service_sub_category_id = table.Column<int>(type: "integer", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_services", x => x.id);
                    table.CheckConstraint("ck_services_commission_range", "commission >= 0 AND commission <= 100");
                    table.CheckConstraint("ck_services_duration_positive", "duration_minutes > 0");
                    table.CheckConstraint("ck_services_price_positive", "price > 0");
                    table.ForeignKey(
                        name: "fk_services_sub_categories_service_sub_category_id",
                        column: x => x.service_sub_category_id,
                        principalTable: "sub_categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "service_images",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    image_url = table.Column<string>(type: "text", nullable: false),
                    service_id = table.Column<int>(type: "integer", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false, defaultValue: 0),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_service_images", x => x.id);
                    table.CheckConstraint("ck_service_images_sort_order_non_negative", "\"sort_order\" >= 0");
                    table.ForeignKey(
                        name: "fk_service_images_services_service_id",
                        column: x => x.service_id,
                        principalTable: "services",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_service_images_service_id_sort_order",
                table: "service_images",
                columns: new[] { "service_id", "sort_order" });

            migrationBuilder.CreateIndex(
                name: "ix_services_service_name_service_sub_category_id",
                table: "services",
                columns: new[] { "service_name", "service_sub_category_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_services_service_sub_category_id",
                table: "services",
                column: "service_sub_category_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "service_images");

            migrationBuilder.DropTable(
                name: "services");
        }
    }
}
