using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Remp.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddScheduleStaffAndServiceItems : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "HasFloorPlan",
                table: "ListingCases",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "HasPhotography",
                table: "ListingCases",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "HasVRTour",
                table: "ListingCases",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "HasVideography",
                table: "ListingCases",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "ScheduleEnd",
                table: "ListingCases",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ScheduleStart",
                table: "ListingCases",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ServiceStaff",
                table: "ListingCases",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HasFloorPlan",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "HasPhotography",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "HasVRTour",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "HasVideography",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "ScheduleEnd",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "ScheduleStart",
                table: "ListingCases");

            migrationBuilder.DropColumn(
                name: "ServiceStaff",
                table: "ListingCases");
        }
    }
}
