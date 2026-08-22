import { appState } from "../state/appState.js";
import { MealAPI } from "../api/mealdb.js";

export function getLoadingSpinner() {
  return `
    <div class="flex items-center justify-center py-12 col-span-full">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>`;
}

export function getEmptyState(
  title = "No items found",
  message = "Try searching for something else",
) {
  return `
    <div class="flex flex-col items-center justify-center py-12 text-center col-span-full">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
        </div>
        <p class="text-gray-500 text-lg font-medium">${title}</p>
        <p class="text-gray-400 text-sm mt-2">${message}</p>
    </div>`;
}

const categoryMap = {
  Beef: { icon: "fa-drumstick-bite", cls: "cat-beef" },
  Chicken: { icon: "fa-drumstick-bite", cls: "cat-chicken" },
  Dessert: { icon: "fa-cake-candles", cls: "cat-dessert" },
  Lamb: { icon: "fa-drumstick-bite", cls: "cat-lamb" },
  Miscellaneous: { icon: "fa-bowl-rice", cls: "cat-misc" },
  Pasta: { icon: "fa-bowl-food", cls: "cat-pasta" },
  Pork: { icon: "fa-bacon", cls: "cat-pork" },
  Seafood: { icon: "fa-fish", cls: "cat-seafood" },
  Side: { icon: "fa-plate-wheat", cls: "cat-side" },
  Starter: { icon: "fa-utensils", cls: "cat-starter" },
  Vegan: { icon: "fa-leaf", cls: "cat-vegan" },
  Vegetarian: { icon: "fa-seedling", cls: "cat-veg" },
};

const nutriScoreColors = {
  a: "bg-emerald-600",
  b: "bg-green-500",
  c: "bg-yellow-500",
  d: "bg-orange-500",
  e: "bg-red-500",
};

export class Components {
  constructor() {
    this.mealAPI = new MealAPI();
    this.categoriesGrid = document.getElementById("categories-grid");
    this.recipesGrid = document.getElementById("recipes-grid");
    this.recipesCount = document.getElementById("recipes-count");
    this.productsGrid = document.getElementById("products-grid");
    this.productsCount = document.getElementById("products-count");
    this.loggedItemsList = document.getElementById("logged-items-list");
  }

  renderCategories(categories = []) {
    if (!this.categoriesGrid) return;
    const list = categories
      .filter((c) => !["Breakfast", "Goat"].includes(c.name || c.strCategory))
      .slice(0, 12);
    this.categoriesGrid.innerHTML = list
      .map((cat) => {
        const name = cat.name || cat.strCategory || "";
        const item = categoryMap[name] || {
          icon: "fa-utensils",
          cls: "cat-side",
        };
        const isSelected = appState.selectedCategory === name;
        return `
        <div class="category-card ${item.cls}-bg ${isSelected ? "ring-2 ring-gray-900 shadow-md scale-[1.02]" : "hover:shadow-md"} rounded-xl p-3 border cursor-pointer transition-all group" data-category="${name}">
          <div class="flex items-center gap-2.5">
            <div class="${item.cls}-icon w-9 h-9 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
              <i class="fa-solid ${item.icon}"></i>
            </div>
            <h3 class="text-sm font-bold text-gray-900">${name}</h3>
          </div>
        </div>`;
      })
      .join("");
  }

  renderRecipes(recipes = []) {
    if (!this.recipesGrid) return;
    if (this.recipesCount)
      this.recipesCount.textContent = `Showing ${recipes.length} recipes`;
    if (!recipes.length) {
      this.recipesGrid.innerHTML = getEmptyState("No recipes found");
      return;
    }

    const viewMode = appState.viewMode || "grid";

    if (viewMode === "list") {
      this.recipesGrid.className = "grid grid-cols-2 lg:grid-cols-2 gap-5";
      this.recipesGrid.innerHTML = recipes
        .map(
          (meal) => `
        <div class="recipe-card bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-row items-stretch border border-gray-100" data-meal-id="${meal.id || meal.idMeal}">
          <div class="w-44 sm:w-48 h-40 shrink-0 overflow-hidden">
            <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="${meal.thumbnail || meal.strMealThumb}" alt="${meal.name || meal.strMeal}" loading="lazy"/>
          </div>
          <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div>
              <h3 class="text-base font-bold text-gray-900 mb-1.5 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name || meal.strMeal}</h3>
              <p class="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">${meal.instructions || "Delicious recipe to try!"}</p>
            </div>
            <div class="flex items-center justify-between text-xs pt-2">
              <span class="font-semibold text-gray-700 flex items-center gap-1.5">
                <i class="fa-solid fa-utensils text-emerald-600"></i> ${meal.category || meal.strCategory || "Recipe"}
              </span>
              <span class="font-semibold text-gray-700 flex items-center gap-1.5">
                <i class="fa-solid fa-globe text-blue-500"></i> ${meal.area || meal.strArea || "Global"}
              </span>
            </div>
          </div>
        </div>`,
        )
        .join("");
    } else {
      this.recipesGrid.className =
        "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5";
      this.recipesGrid.innerHTML = recipes
        .map(
          (meal) => `
        <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${meal.id || meal.idMeal}">
          <div class="relative h-48 overflow-hidden">
            <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="${meal.thumbnail || meal.strMealThumb}" alt="${meal.name || meal.strMeal}" loading="lazy"/>
            <div class="absolute bottom-3 left-3 flex gap-2">
              <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">${meal.category || meal.strCategory || "Recipe"}</span>
              <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${meal.area || meal.strArea || "Global"}</span>
            </div>
          </div>
          <div class="p-4">
            <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name || meal.strMeal}</h3>
            <p class="text-xs text-gray-600 mb-3 line-clamp-2">${meal.instructions || "Delicious recipe to try!"}</p>
            <div class="flex items-center justify-between text-xs pt-2 border-t border-gray-50">
              <span class="font-semibold text-gray-900">
                <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                ${meal.category || meal.strCategory || "Recipe"}
              </span>
              <span class="font-semibold text-gray-500">
                <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                ${meal.area || meal.strArea || "Global"}
              </span>
            </div>
          </div>
        </div>`,
        )
        .join("");
    }
  }

  renderMealDetails(meal) {
    const container = document.getElementById("meal-details");
    if (!container || !meal) return;

    appState.currentMeal = meal;

    const ingredients = meal.ingredients || [];
    const ingredientsHtml = ingredients
      .map(
        (i) => `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
          <input
            type="checkbox"
            class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300 cursor-pointer"
          />
          <span class="text-gray-700">
            <span class="font-medium text-gray-900">${i.measure || ""}</span> ${i.ingredient || ""}
          </span>
        </div>`,
      )
      .join("");

    const rawInstructions = Array.isArray(meal.instructions)
      ? meal.instructions
      : (meal.instructions || "")
          .split(/\r?\n/)
          .filter((s) => s.trim().length > 0);

    const instructionsHtml = rawInstructions
      .map(
        (step, idx) => `
        <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
          <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
            ${idx + 1}
          </div>
          <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
        </div>`,
      )
      .join("");

    const nutrition = meal.nutrition || {};
    const calories =
      Math.round(Number(nutrition.calories || nutrition.energy)) || 485;
    const protein =
      Math.round(Number(nutrition.protein || nutrition.proteins)) || 42;
    const carbs =
      Math.round(Number(nutrition.carbs || nutrition.carbohydrates)) || 52;
    const fat = Math.round(Number(nutrition.fat || nutrition.fats)) || 8;
    const fiber = Math.round(Number(nutrition.fiber)) || 4;
    const sugar = Math.round(Number(nutrition.sugar || nutrition.sugars)) || 12;
    const satFat =
      Math.round(
        Number(
          nutrition.saturatedFat ||
            nutrition.satFat ||
            nutrition["saturated-fat"] ||
            nutrition.saturated_fat,
        ),
      ) || 3;
    const cholesterol = Math.round(Number(nutrition.cholesterol)) || 85;
    const sodium = Math.round(Number(nutrition.sodium)) || 620;
    const servings = Number(meal.servings) || 4;
    const totalCalories =
      Math.round(Number(nutrition.totalCalories)) || calories * servings;

    const youtubeRaw =
      meal.youtube || meal.strYoutube || meal.video || meal.strVideo || "";

    const getYoutubeId = (url) => {
      try {
        const u = new URL(url);
        return u.searchParams.get("v") || u.pathname.split("/").pop() || null;
      } catch {
        return null;
      }
    };

    const videoId = youtubeRaw ? getYoutubeId(youtubeRaw) : null;
    const youtubeEmbedUrl = videoId
      ? `https://www.youtube.com/embed/${videoId}`
      : null;

    container.innerHTML = `
      <div class="max-w-7xl mx-auto">
        <!-- Back Button -->
        <button
          id="back-to-meals-btn"
          class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors cursor-pointer"
        >
          <i class="fa-solid fa-arrow-left"></i>
          <span>Back to Recipes</span>
        </button>

        <!-- Hero Section -->
        <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div class="relative h-80 md:h-96">
            <img
              src="${meal.thumbnail || meal.strMealThumb || ""}"
              alt="${meal.name || meal.strMeal || "Meal"}"
              class="w-full h-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            <div class="absolute bottom-0 left-0 right-0 p-8">
              <div class="flex items-center gap-3 mb-3">
                ${meal.category || meal.strCategory ? `<span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category || meal.strCategory}</span>` : ""}
                ${meal.area || meal.strArea ? `<span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area || meal.strArea}</span>` : ""}
                ${meal.tags ? `<span class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full">${meal.tags}</span>` : ""}
              </div>
              <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
                ${meal.name || meal.strMeal || "Recipe"}
              </h1>
              <div class="flex items-center gap-6 text-white/90">
                <span class="flex items-center gap-2">
                  <i class="fa-solid fa-clock"></i>
                  <span>30 min</span>
                </span>
                <span class="flex items-center gap-2">
                  <i class="fa-solid fa-utensils"></i>
                  <span id="hero-servings">${servings} servings</span>
                </span>
                <span class="flex items-center gap-2">
                  <i class="fa-solid fa-fire"></i>
                  <span id="hero-calories">${calories} cal/serving</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-wrap gap-3 mb-8">
          <button
            id="log-meal-btn"
            class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-md cursor-pointer"
            data-meal-id="${meal.id || meal.idMeal || ""}"
          >
            <i class="fa-solid fa-clipboard-list pointer-events-none"></i>
            <span>Log This Meal</span>
          </button>
        </div>

        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left Column - Ingredients, Instructions & Video -->
          <div class="lg:col-span-2 space-y-8">
            <!-- Ingredients -->
            <div class="bg-white rounded-2xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-list-check text-emerald-600"></i>
                Ingredients
                <span class="text-sm font-normal text-gray-500 ml-auto">${ingredients.length} items</span>
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${ingredientsHtml}
              </div>
            </div>

            <!-- Instructions -->
            <div class="bg-white rounded-2xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                Instructions
              </h2>
              <div class="space-y-4">
                ${instructionsHtml}
              </div>
            </div>

            <!-- Video Section -->
            ${
              youtubeEmbedUrl
                ? `
            <div class="bg-white rounded-2xl shadow-lg p-6">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-video text-red-500"></i>
                Video Tutorial
              </h2>
              <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                <iframe
                  src="${youtubeEmbedUrl}"
                  class="absolute inset-0 w-full h-full"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>
            </div>`
                : ""
            }
          </div>

          <!-- Right Column - Nutrition -->
          <div class="space-y-6">
            <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                Nutrition Facts
              </h2>
              <div id="nutrition-facts-container">
                <p class="text-sm text-gray-500 mb-4">Per serving</p>

                <div class="text-center py-4 mb-4 bg-emerald-50 rounded-xl">
                  <p class="text-sm text-gray-600">Calories per serving</p>
                  <p class="text-4xl font-bold text-emerald-600">${calories}</p>
                  <p class="text-xs text-gray-500 mt-1">Total: ${totalCalories} cal</p>
                </div>

                <div class="space-y-4">
                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700 text-sm">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${protein}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((protein / 100) * 100))}%"></div>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700 text-sm">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((carbs / 250) * 100))}%"></div>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700 text-sm">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((fat / 70) * 100))}%"></div>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700 text-sm">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((fiber / 30) * 100))}%"></div>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700 text-sm">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${sugar}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-pink-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((sugar / 50) * 100))}%"></div>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-red-500"></div>
                        <span class="text-gray-700 text-sm">Saturated Fat</span>
                      </div>
                      <span class="font-bold text-gray-900 text-sm">${satFat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-red-500 h-2 rounded-full" style="width: ${Math.min(100, Math.round((satFat / 25) * 100))}%"></div>
                    </div>
                  </div>
                </div>

                <div class="mt-6 pt-6 border-t border-gray-100">
                  <h3 class="text-sm font-semibold text-gray-900 mb-3">Other</h3>
                  <div class="grid grid-cols-2 gap-3 text-sm">
                    <div class="flex justify-between">
                      <span class="text-gray-600">Cholesterol</span>
                      <span class="font-bold text-gray-900">${cholesterol}mg</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-600">Sodium</span>
                      <span class="font-bold text-gray-900">${sodium}mg</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  renderProducts(products = []) {
    if (!this.productsGrid) return;
    if (this.productsCount)
      this.productsCount.textContent = `Showing ${products.length} products`;
    if (!products.length) {
      this.productsGrid.innerHTML = getEmptyState("No products found");
      return;
    }

    this.productsGrid.innerHTML = products
      .map((p) => {
        const nutrients = p.nutrients || p.nutriments || {};
        const score = (
          p.nutriscore_grade ||
          p.nutrition_grades ||
          ""
        ).toLowerCase();
        const scoreColor = nutriScoreColors[score] || "bg-gray-500";
        const calories =
          nutrients.calories ||
          nutrients["energy-kcal_100g"] ||
          nutrients.energy_kcal ||
          0;
        const protein = nutrients.protein || nutrients.proteins_100g || 0;
        const carbs = nutrients.carbs || nutrients.carbohydrates_100g || 0;
        const fat = nutrients.fat || nutrients.fat_100g || 0;

        return `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between" data-barcode="${p.barcode || p.code || ""}">
          <div>
            <div class="relative h-44 bg-gray-100 flex items-center justify-center overflow-hidden p-2">
              <img class="max-h-full object-contain group-hover:scale-105 transition-transform duration-300" src="${p.image || p.image_front_url || p.image_url || "https://images.openfoodfacts.org/images/icons/dist/placeholder.svg"}" alt="${p.name || p.product_name || "Product"}" loading="lazy" />
              ${score ? `<div class="absolute top-2 left-2 ${scoreColor} text-white text-xs font-bold px-2 py-0.5 rounded uppercase">Nutri-Score ${score}</div>` : ""}
            </div>
            <div class="p-4">
              <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${p.brand || p.brands || "Brand"}</p>
              <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors text-sm">${p.name || p.product_name || "Unnamed Product"}</h3>
              <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                <span><i class="fa-solid fa-fire mr-1 text-orange-500"></i>${Math.round(calories)} kcal / 100g</span>
              </div>
              <div class="grid grid-cols-3 gap-1 text-center mb-3">
                <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${Math.round(protein)}g</p><p class="text-[10px] text-gray-500">Protein</p></div>
                <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${Math.round(carbs)}g</p><p class="text-[10px] text-gray-500">Carbs</p></div>
                <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${Math.round(fat)}g</p><p class="text-[10px] text-gray-500">Fat</p></div>
              </div>
            </div>
          </div>
          <div class="px-4 pb-4">
            <button class="log-product-btn w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition"
              data-name="${p.name || p.product_name || "Product"}"
              data-calories="${Math.round(calories)}"
              data-protein="${Math.round(protein)}"
              data-carbs="${Math.round(carbs)}"
              data-fat="${Math.round(fat)}">
              <i class="fa-solid fa-plus mr-1 pointer-events-none"></i> Log Product
            </button>
          </div>
        </div>`;
      })
      .join("");
  }

  renderFoodLog() {
    const listContainer = document.getElementById("logged-items-list");
    const clearBtn = document.getElementById("clear-foodlog");
    const dateEl = document.getElementById("foodlog-date");
    const itemsCountEl = document.querySelector("#foodlog-today-section h4");
    const totals = appState.getDailyTotals();

    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
    }

    if (itemsCountEl) {
      itemsCountEl.textContent = `Logged Items (${appState.foodLog.length})`;
    }

    const updateBar = (idx, current, max) => {
      const parent = document.querySelectorAll(
        "#foodlog-today-section .rounded-xl",
      )[idx];
      if (!parent) return;
      parent.querySelector("span:last-child").textContent =
        `${current} / ${max} ${idx === 0 ? "kcal" : "g"}`;
      parent.querySelector(".rounded-full > div").style.width =
        `${Math.min(100, (current / max) * 100)}%`;
    };

    updateBar(0, totals.calories, 2000);
    updateBar(1, totals.protein, 50);
    updateBar(2, totals.carbs, 250);
    updateBar(3, totals.fat, 65);

    if (clearBtn)
      clearBtn.style.display = appState.foodLog.length ? "block" : "none";

    if (!appState.foodLog.length) {
      listContainer.innerHTML = `
        <div class="text-center py-8 text-gray-500">
          <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
          <p class="font-medium">No meals logged today</p>
          <p class="text-sm">Add meals from the Meals page or scan products</p>
        </div>`;
    } else {
      listContainer.innerHTML = appState.foodLog
        .map(
          (item) => `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all">
          <div>
            <p class="font-semibold text-gray-900">${item.name}</p>
            <p class="text-xs text-gray-500">${item.time} • ${item.calories} kcal (P: ${item.protein}g, C: ${item.carbs}g, F: ${item.fat}g)</p>
          </div>
          <button class="delete-log-item text-gray-400 hover:text-red-500 p-2 rounded-lg transition" data-id="${item.id}" title="Remove item">
            <i class="fa-solid fa-trash pointer-events-none"></i>
          </button>
        </div>`,
        )
        .join("");
    }

    this.renderChart();
  }

  renderChart() {
    const chartDiv = document.getElementById("weekly-chart");
    if (!chartDiv) return;

    chartDiv.className =
      "grid grid-cols-7 gap-2 md:gap-4 items-center text-center pt-2";

    const days = [];
    const today = new Date();

    // Generate last 7 days ending today
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      days.push(d);
    }

    const todayTotals = appState.getDailyTotals();
    const todayCalories = todayTotals.calories || 0;

    chartDiv.innerHTML = days
      .map((date, idx) => {
        const isToday = idx === 6;
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        const dayNum = date.getDate();
        const cal = isToday ? todayCalories : 0;

        if (isToday) {
          return `
            <div class="bg-indigo-100/60 rounded-2xl p-2.5 sm:p-3 py-4 flex flex-col items-center justify-center transition-all shadow-xs">
              <span class="text-xs font-semibold text-gray-700 mb-1">${dayName}</span>
              <span class="text-sm sm:text-base font-bold text-gray-900 mb-2">${dayNum}</span>
              <span class="text-xs sm:text-sm font-bold ${cal > 0 ? "text-indigo-600" : "text-gray-400"} leading-tight">${cal}</span>
              <span class="text-[10px] text-gray-400">kcal</span>
            </div>
          `;
        }

        return `
          <div class="p-2 py-3 flex flex-col items-center justify-center rounded-xl transition-all">
            <span class="text-xs font-medium text-gray-500 mb-1">${dayName}</span>
            <span class="text-sm sm:text-base font-bold text-gray-800 mb-2">${dayNum}</span>
            <span class="text-xs sm:text-sm font-semibold text-gray-300 leading-tight">${cal}</span>
            <span class="text-[10px] text-gray-400">kcal</span>
          </div>
        `;
      })
      .join("");
  }

  showProductModal(product) {
    document.getElementById("product-modal")?.remove();

    const nutrients = product.nutrients || product.nutriments || {};
    const name = product.name || product.product_name || "Product";
    const brand = product.brand || product.brands || "";
    const image =
      product.image ||
      product.image_front_url ||
      product.image_url ||
      "https://images.openfoodfacts.org/images/icons/dist/placeholder.svg";

    const score = (
      product.nutriscore_grade ||
      product.nutrition_grades ||
      ""
    ).toLowerCase();
    const nova = product.nova_group || product.nova_groups || "";

    const n = (v) => Math.round(Number(v)) || 0;
    const calories = n(
      nutrients.calories ||
        nutrients["energy-kcal_100g"] ||
        nutrients.energy_kcal,
    );
    const protein = n(nutrients.protein || nutrients.proteins_100g);
    const carbs = n(
      nutrients.carbs ||
        nutrients.carbohydrates_100g ||
        nutrients.carbohydrates,
    );
    const fat = n(nutrients.fat || nutrients.fat_100g);
    const sugar = n(
      nutrients.sugar || nutrients.sugars_100g || nutrients.sugars,
    );
    const satFat = n(
      nutrients["saturated-fat"] ||
        nutrients.saturated_fat ||
        nutrients["saturated-fat_100g"],
    );
    const fiber = n(
      nutrients.fiber || nutrients.fiber_100g || nutrients.fibers_100g,
    );
    const salt =
      Math.round(Number(nutrients.salt || nutrients.salt_100g || 0) * 100) /
      100;

    const ingredientsText =
      product.ingredients_text ||
      product.ingredientsText ||
      product.ingredients ||
      "";
    const allergens =
      product.allergens_tags ||
      product.allergensTags ||
      product.allergens ||
      "";
    const allergensText = Array.isArray(allergens)
      ? allergens.map((a) => a.replace(/^en:/, "")).join(", ")
      : typeof allergens === "string"
        ? allergens.replace(/en:/g, "")
        : "";

    const scoreHex = {
      a: "#22c55e",
      b: "#84cc16",
      c: "#eab308",
      d: "#f97316",
      e: "#ef4444",
    };
    const scoreBg = scoreHex[score] || "#6b7280";

    const row = (label, val, unit, color, max) => {
      const pct = Math.min(100, Math.round((val / max) * 100));
      return `<div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px">
          <span style="font-size:13px;color:#374151">${label}</span>
          <span style="font-size:13px;font-weight:700;color:#111827">${val}${unit}</span>
        </div>
        <div style="background:#d1fae5;border-radius:9999px;height:6px">
          <div style="background:${color};width:${pct}%;height:6px;border-radius:9999px"></div>
        </div>
      </div>`;
    };

    const overlay = document.createElement("div");
    overlay.id = "product-modal";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);padding:16px;backdrop-filter:blur(4px)";

    overlay.innerHTML = `
      <div id="product-modal-card"
        style="background:#fff;border-radius:20px;box-shadow:0 25px 60px rgba(0,0,0,.3);width:100%;max-width:460px;max-height:90vh;overflow-y:auto;transform:scale(.95);opacity:0;transition:transform .2s,opacity .2s">

        <!-- Header -->
        <div style="display:flex;align-items:flex-start;gap:14px;padding:18px 18px 14px;border-bottom:1px solid #f3f4f6">
          <img src="${image}" alt="${name}"
            style="width:68px;height:68px;object-fit:contain;border-radius:12px;border:1px solid #e5e7eb;background:#f9fafb;flex-shrink:0" />
          <div style="flex:1;min-width:0">
            ${brand ? `<p style="font-size:12px;color:#10b981;font-weight:600;margin:0 0 2px">${brand}</p>` : ""}
            <h3 style="font-size:18px;font-weight:800;color:#111827;margin:0 0 8px;line-height:1.3">${name}</h3>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${score ? `<span style="padding:4px 10px;background:${scoreBg};color:#fff;font-size:11px;font-weight:700;border-radius:8px">${score.toUpperCase()} Nutri-Score</span>` : ""}
              ${nova ? `<span style="padding:4px 10px;background:#fff7ed;color:#c2410c;font-size:11px;font-weight:700;border-radius:8px;border:1px solid #fed7aa">${nova} NOVA</span>` : ""}
            </div>
          </div>
          <button id="product-modal-close"
            style="background:none;border:none;cursor:pointer;color:#9ca3af;font-size:20px;padding:2px;flex-shrink:0;line-height:1">✕</button>
        </div>

        <!-- Nutrition Facts -->
        <div style="padding:16px 18px">
          <div style="background:#f0fdf4;border-radius:14px;padding:16px;margin-bottom:14px">
            <p style="font-size:12px;font-weight:700;color:#6b7280;margin:0 0 12px;letter-spacing:.5px">
              NUTRITION FACTS &nbsp;<span style="font-weight:400">(per 100g)</span>
            </p>

            <div style="text-align:center;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid #d1fae5">
              <p style="font-size:56px;font-weight:900;color:#111827;line-height:1;margin:0">${calories}</p>
              <p style="font-size:13px;color:#6b7280;margin:4px 0 0">Calories</p>
            </div>

            ${row("Protein", protein, "g", "#10b981", 100)}
            ${row("Carbs", carbs, "g", "#3b82f6", 300)}
            ${row("Fat", fat, "g", "#a855f7", 80)}
            ${row("Sugar", sugar, "g", "#f97316", 100)}

            <div style="border-top:1px solid #d1fae5;padding-top:10px;margin-top:4px;display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;gap:6px">
              <div><span style="font-size:13px;font-weight:700;color:#374151">${satFat}g</span><br><span style="font-size:11px;color:#9ca3af">Saturated Fat</span></div>
              <div><span style="font-size:13px;font-weight:700;color:#374151">${fiber}g</span><br><span style="font-size:11px;color:#9ca3af">Fiber</span></div>
              <div><span style="font-size:13px;font-weight:700;color:#374151">${salt}g</span><br><span style="font-size:11px;color:#9ca3af">Salt</span></div>
            </div>
          </div>

          ${
            ingredientsText
              ? `
          <div style="margin-bottom:12px">
            <p style="font-size:13px;font-weight:700;color:#111827;margin:0 0 5px">
              <i class="fa-solid fa-list" style="color:#6b7280;margin-right:5px"></i>Ingredients
            </p>
            <p style="font-size:13px;color:#4b5563;line-height:1.6;margin:0">${typeof ingredientsText === "string" ? ingredientsText : ""}</p>
          </div>`
              : ""
          }

          ${
            allergensText
              ? `
          <div style="background:#fff5f5;border:1px solid #fecaca;border-radius:12px;padding:10px 12px;margin-bottom:14px">
            <p style="font-size:12px;font-weight:700;color:#dc2626;margin:0 0 3px">⚠ Allergens</p>
            <p style="font-size:13px;color:#ef4444;margin:0">${allergensText}</p>
          </div>`
              : ""
          }

          <div style="display:flex;gap:10px">
            <button id="product-modal-log"
              style="flex:1;padding:13px;background:#10b981;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 4px 14px rgba(16,185,129,.4)">
              <i class="fa-solid fa-plus pointer-events-none"></i> Log This Food
            </button>
            <button id="product-modal-cancel"
              style="flex:1;padding:13px;background:#f3f4f6;color:#374151;border:none;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer">
              Close
            </button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      const card = document.getElementById("product-modal-card");
      if (card) {
        card.style.transform = "scale(1)";
        card.style.opacity = "1";
      }
    });

    const close = () => {
      const card = document.getElementById("product-modal-card");
      if (card) {
        card.style.transform = "scale(.95)";
        card.style.opacity = "0";
      }
      setTimeout(() => overlay.remove(), 200);
    };

    document
      .getElementById("product-modal-close")
      ?.addEventListener("click", close);
    document
      .getElementById("product-modal-cancel")
      ?.addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });

    document
      .getElementById("product-modal-log")
      ?.addEventListener("click", () => {
        appState.addToFoodLog({ name, calories, protein, carbs, fat });
        close();
        if (window.Swal) {
          window.Swal.fire({
            title: "Product Logged!",
            html: `<p style="color:#4b5563;margin-bottom:8px"><b>${name}</b> has been added to your daily log.</p><p style="color:#10b981;font-weight:bold">+${calories} calories</p>`,
            icon: "success",
            timer: 1800,
            showConfirmButton: false,
          });
        }
      });
  }
}
