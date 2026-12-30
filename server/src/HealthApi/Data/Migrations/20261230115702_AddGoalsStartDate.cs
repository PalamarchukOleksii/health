using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230115702_AddGoalsStartDate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropPrimaryKey(
            name: "PK_Goals",
            table: "Goals");

        migrationBuilder.AddColumn<DateOnly>(
            name: "StartDate",
            table: "Goals",
            type: "date",
            nullable: false,
            defaultValue: new DateOnly(1, 1, 1));

        migrationBuilder.AddPrimaryKey(
            name: "PK_Goals",
            table: "Goals",
            columns: new[] { "UserId", "StartDate" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropPrimaryKey(
            name: "PK_Goals",
            table: "Goals");

        migrationBuilder.DropColumn(
            name: "StartDate",
            table: "Goals");

        migrationBuilder.AddPrimaryKey(
            name: "PK_Goals",
            table: "Goals",
            column: "UserId");
    }
}
