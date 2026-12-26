namespace HealthApi.Handlers.FoodItems;

public static class FoodItemValidation
{
    public static string? Validate(string? name, decimal protein, decimal carbohydrates, decimal fat)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return "Name is required.";
        }

        if (protein < 0 || carbohydrates < 0 || fat < 0)
        {
            return "Nutrients cannot be negative.";
        }

        // Checked individually first so that huge values cannot overflow the sum.
        if (protein > 1 || carbohydrates > 1 || fat > 1 || protein + carbohydrates + fat > 1)
        {
            return "Nutrients are per gram of food and cannot add up to more than 1.";
        }

        return null;
    }
}
