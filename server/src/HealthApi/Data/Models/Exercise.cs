using System.Linq.Expressions;

namespace HealthApi.Data.Models;

public class Exercise
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public required string Name { get; set; }
    public required string Muscle { get; set; }
    public required string Equipment { get; set; }

    public virtual User? User { get; set; }

    // Exercises without a user are shared with everyone.
    public static Expression<Func<Exercise, bool>> VisibleTo(Guid userId) =>
        e => e.UserId == null || e.UserId == userId;
}
