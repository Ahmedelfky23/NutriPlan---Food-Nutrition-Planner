class AppState {
  constructor() {
    this.currentPage = "meals";

    this.meals = [];
    this.categories = [];
    this.areas = [];

    this.currentMeal = null;

    this.searchQuery = "";
    this.selectedCategory = "";
    this.selectedArea = "";

    this.products = [];

    this.foodLog = this.loadFoodLog();

    this.isLoading = false;
  }
  renderCurrentPage() {}
  savePage() {}
  loadFoodLog() {
    const savedFoodLog =
      localStorage.getItem("nutriplan-foodlog") ||
      localStorage.getItem("nutriplan-food-log");

    if (!savedFoodLog) {
      return [];
    }

    try {
      return JSON.parse(savedFoodLog);
    } catch (error) {
      console.error("Failed to load food log:", error);
      return [];
    }
  }

  saveFoodLog() {
    localStorage.setItem("nutriplan-foodlog", JSON.stringify(this.foodLog));
  }

  addToFoodLog(meal) {
    const logEntry = {
      id:
        meal.id ||
        `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: meal.name || meal.title || "Logged Item",
      calories: Math.round(Number(meal.calories)) || 0,
      protein: Math.round(Number(meal.protein)) || 0,
      carbs: Math.round(Number(meal.carbs)) || 0,
      fat: Math.round(Number(meal.fat)) || 0,
      time:
        meal.time ||
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      date: meal.date || new Date().toISOString().split("T")[0],
    };
    this.foodLog.unshift(logEntry);
    this.saveFoodLog();
    this.renderCurrentPage();
    return logEntry;
  }

  addtoFoodLog(meal) {
    return this.addToFoodLog(meal);
  }

  removeFoodLog(id) {
    this.foodLog = this.foodLog.filter(
      (item) => String(item.id) !== String(id),
    );
    this.saveFoodLog();
    this.renderCurrentPage();
  }

  clearFoodLog() {
    this.foodLog = [];
    this.saveFoodLog();
    this.renderCurrentPage();
  }

  getDailyTotals() {
    return this.foodLog.reduce(
      (acc, item) => ({
        calories: acc.calories + (Number(item.calories) || 0),
        protein: acc.protein + (Number(item.protein) || 0),
        carbs: acc.carbs + (Number(item.carbs) || 0),
        fat: acc.fat + (Number(item.fat) || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
  }
  setPage(page) {
    this.currentPage = page;
    this.renderCurrentPage();
    this.savePage();
  }
  setMeals(meals) {
    this.meals = meals;
    this.renderCurrentPage();
  }
  setCategories(categories) {
    this.categories = categories;
    this.renderCurrentPage();
  }
  setAreas(areas) {
    this.areas = areas;
    this.renderCurrentPage();
  }
  setCurrentMeal(meal) {
    this.currentMeal = meal;
    this.renderCurrentPage();
  }
  setSearchQuery(searchQuery) {
    this.searchQuery = searchQuery;
    this.renderCurrentPage();
  }
  setSelectedCategory(selectedCategory) {
    this.selectedCategory = selectedCategory;
    this.renderCurrentPage();
  }
  setSelectedArea(selectedArea) {
    this.selectedArea = selectedArea;
    this.renderCurrentPage();
  }
  setProducts(products) {
    this.products = products;
    this.renderCurrentPage();
  }
  setFoodLog(foodLog) {
    this.foodLog = foodLog;
    this.saveFoodLog();
    this.renderCurrentPage();
  }
  setLoading(isLoading) {
    this.isLoading = isLoading;
    this.renderCurrentPage();
  }
}
export const appState = new AppState();
