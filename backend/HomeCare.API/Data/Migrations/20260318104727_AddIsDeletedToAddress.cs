using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIsDeletedToAddress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_deleted",
                table: "address",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "updated_at",
                table: "address",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_address_customer_id",
                table: "address",
                column: "customer_id");

            migrationBuilder.AddForeignKey(
                name: "fk_address_customers_customer_id",
                table: "address",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_address_customers_customer_id",
                table: "address");

            migrationBuilder.DropIndex(
                name: "ix_address_customer_id",
                table: "address");

            migrationBuilder.DropColumn(
                name: "is_deleted",
                table: "address");

            migrationBuilder.DropColumn(
                name: "updated_at",
                table: "address");
        }
    }
}
