namespace HealthApi.Data.Models;

public class FoodPortion
{
    public Guid UserId { get; set; }
    public Guid FoodId { get; set; }
    public required string Name { get; set; }
    public int Grams { get; set; }

    public virtual User User { get; set; } = null!;
    public virtual Food Food { get; set; } = null!;
}
