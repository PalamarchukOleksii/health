namespace HealthApi.Data.Models;

public class RecipeIngredient
{
    public Guid RecipeId { get; set; }
    public Guid FoodId { get; set; }
    public int QuantityGrams { get; set; }

    public virtual Food Recipe { get; set; } = null!;
    public virtual Food Food { get; set; } = null!;
}
