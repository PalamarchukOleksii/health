namespace HealthApi.Models;

public class FoodItem
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public required string Name { get; set; }
    public decimal ProteinGramsPerGram { get; set; }
    public decimal CarbohydratesGramsPerGram { get; set; }
    public decimal FatGramsPerGram { get; set; }
    public decimal Calories => ProteinGramsPerGram * 4 + CarbohydratesGramsPerGram * 4 + FatGramsPerGram * 9;

    public virtual ICollection<FoodIntake> FoodIntakes { get; set; } = [];
    public virtual User? User { get; set; }
}