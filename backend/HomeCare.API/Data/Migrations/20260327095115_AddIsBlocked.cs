using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIsBlocked : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings");

            migrationBuilder.AddColumn<bool>(
                name: "is_blocked",
                table: "customers",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AlterColumn<int>(
                name: "service_partner_id",
                table: "bookings",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings",
                column: "service_partner_id",
                principalTable: "service_partners",
                principalColumn: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "is_blocked",
                table: "customers");

            migrationBuilder.AlterColumn<int>(
                name: "service_partner_id",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "fk_bookings_service_partners_service_partner_id",
                table: "bookings",
                column: "service_partner_id",
                principalTable: "service_partners",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
