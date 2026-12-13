using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddNavigationProperty : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_categories_service_type_service_type_id",
                table: "categories");

            migrationBuilder.DropCheckConstraint(
                name: "ck_service_images_sort_order_non_negative",
                table: "service_images");

            migrationBuilder.AlterColumn<List<string>>(
                name: "service_includes",
                table: "services",
                type: "text[]",
                nullable: false,
                defaultValueSql: "'{}'",
                oldClrType: typeof(List<string>),
                oldType: "text[]");

            migrationBuilder.AlterColumn<List<string>>(
                name: "service_excludes",
                table: "services",
                type: "text[]",
                nullable: false,
                defaultValueSql: "'{}'",
                oldClrType: typeof(List<string>),
                oldType: "text[]");

            migrationBuilder.AddCheckConstraint(
                name: "ck_service_images_sort_order_non_negative",
                table: "service_images",
                sql: "sort_order >= 0");

            migrationBuilder.AddForeignKey(
                name: "fk_categories_service_types_service_type_id",
                table: "categories",
                column: "service_type_id",
                principalTable: "service_types",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_categories_service_types_service_type_id",
                table: "categories");

            migrationBuilder.DropCheckConstraint(
                name: "ck_service_images_sort_order_non_negative",
                table: "service_images");

            migrationBuilder.AlterColumn<List<string>>(
                name: "service_includes",
                table: "services",
                type: "text[]",
                nullable: false,
                oldClrType: typeof(List<string>),
                oldType: "text[]",
                oldDefaultValueSql: "'{}'");

            migrationBuilder.AlterColumn<List<string>>(
                name: "service_excludes",
                table: "services",
                type: "text[]",
                nullable: false,
                oldClrType: typeof(List<string>),
                oldType: "text[]",
                oldDefaultValueSql: "'{}'");

            migrationBuilder.AddCheckConstraint(
                name: "ck_service_images_sort_order_non_negative",
                table: "service_images",
                sql: "\"sort_order\" >= 0");

            migrationBuilder.AddForeignKey(
                name: "fk_categories_service_type_service_type_id",
                table: "categories",
                column: "service_type_id",
                principalTable: "service_types",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
