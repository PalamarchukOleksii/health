using System.Linq.Expressions;

namespace HealthApi.Data.Models;

public class Food
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public required string Name { get; set; }
    public string? Barcode { get; set; }
    public decimal ProteinGramsPerGram { get; set; }
    public decimal CarbohydratesGramsPerGram { get; set; }
    public decimal FatGramsPerGram { get; set; }
    public decimal AlcoholGramsPerGram { get; set; }
    public decimal CaloriesPerGram => CaloriesFrom(ProteinGramsPerGram, CarbohydratesGramsPerGram, FatGramsPerGram) + AlcoholGramsPerGram * 7;

    public virtual ICollection<FoodIntake> FoodIntakes { get; set; } = [];
    public virtual User? User { get; set; }

    public static decimal CaloriesFrom(decimal protein, decimal carbohydrates, decimal fat) =>
        protein * 4 + carbohydrates * 4 + fat * 9;

    public static bool FitsInOneGram(decimal protein, decimal carbohydrates, decimal fat) =>
        protein + carbohydrates + fat <= 1;

    // Foods without a user are shared with everyone.
    public static Expression<Func<Food, bool>> VisibleTo(Guid userId) =>
        f => f.UserId == null || f.UserId == userId;
}