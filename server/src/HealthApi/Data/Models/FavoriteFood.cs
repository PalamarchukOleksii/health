namespace HealthApi.Data.Models;

public class FavoriteFood
{
    public Guid UserId { get; set; }
    public Guid FoodId { get; set; }

    public virtual User User { get; set; } = null!;
    public virtual Food Food { get; set; } = null!;
}
