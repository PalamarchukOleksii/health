using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WorkoutSets;

public static class DeleteWorkoutSet
{
    public static async Task<IResult> Handle(Guid workoutId, Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var deleted = await db.WorkoutSets
            .Where(s => s.Id == id && s.WorkoutId == workoutId && s.Workout.UserId == user.UserId)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? Results.NotFound() : Results.NoContent();
    }
}
