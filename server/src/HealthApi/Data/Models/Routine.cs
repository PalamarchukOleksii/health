namespace HealthApi.Data.Models;

public class Routine
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public required string Name { get; set; }

    public virtual User User { get; set; } = null!;
    public virtual ICollection<RoutineExercise> Exercises { get; set; } = [];
}
