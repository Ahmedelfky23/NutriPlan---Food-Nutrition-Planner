const mainUrl = "https://nutriplan-api.vercel.app/api";
export class MealAPI {
  async request(endpoint) {
    try {
      const res = await fetch(`${mainUrl}${endpoint}`);
      if (!res.ok)
        throw new Error(`Failed to fetch ${res.status} ${res.statusText}`);
      return await res.json();
    } catch (err) {
      console.log("error ", err);
      throw err;
    }
  }
  async searchMeal(search) {
    const endpoint = `/meals/search?q=${encodeURIComponent(search)}`;
    return await this.request(endpoint);
  }
  async filtermeals(category = "", area = "") {
    if (!category && !area) {
      return await this.searchMeal("");
    }
    const params = new URLSearchParams();

    if (category) {
      params.append("category", category);
    }

    if (area) {
      params.append("area", area);
    }

    params.append("page", "1");
    params.append("limit", "25");

    const endpoint = `/meals/filter?${params.toString()}`;

    return await this.request(endpoint);
  }
  async getMealById(id) {
    const endpoint = `/meals/${id}`;
    return await this.request(endpoint);
  }
  async getMealRandom(count = 1) {
    const endpoint = `/meals/random?count=${count}`;
    return await this.request(endpoint);
  }
  async getMealCategories() {
    const endpoint = `/meals/categories`;
    return await this.request(endpoint);
  }
  async getMealAreas() {
    const endpoint = `/meals/areas`;
    return await this.request(endpoint);
  }
}
