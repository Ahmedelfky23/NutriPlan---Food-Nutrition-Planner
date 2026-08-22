const mainUrl = "https://nutriplan-api.vercel.app/api";

export class NutritionAPI {
  async analyzeRecipeNutrition(recipeName, ingredients = [], apiKey = "") {
    try {
      const res = await fetch(`${mainUrl}/nutrition/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "x-api-key": apiKey } : {}),
        },
        body: JSON.stringify({
          recipeName,
          ingredients,
        }),
      });

      if (!res.ok) throw new Error(`Nutrition API error: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error("Failed to analyze nutrition:", err);
      return null;
    }
  }
}
