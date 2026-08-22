import { MealAPI } from "./api/mealdb.js";
import { ProductAPI } from "./api/openfoodfacts.js";
import { NutritionAPI } from "./api/nutrition.js";
import { appState } from "./state/appState.js";
import { Components, getLoadingSpinner } from "./ui/components.js";

const mealAPI = new MealAPI();
const productAPI = new ProductAPI();
const nutritionAPI = new NutritionAPI();
const components = new Components();

appState.renderCurrentPage = () => {
  if (appState.currentPage === "foodlog") {
    components.renderFoodLog();
  }
};

const USDA_API_KEY = "";
// Add message when the user logs a meal
function showMessage(message) {
  const notification = document.createElement("div");
  notification.id = "notification";
  notification.style.cssText =
    "position:fixed;bottom:24px;right:24px;z-index:9999;background:#10b981;color:#fff;padding:14px 20px;border-radius:14px;font-size:14px;font-weight:600;box-shadow:0 8px 24px rgba(16,185,129,.35);display:flex;align-items:center;gap:10px;max-width:360px;transform:translateY(20px);opacity:0;transition:transform .25s,opacity .25s";
  notification.innerHTML = `<i class="fa-solid fa-circle-check" style="font-size:18px"></i><span>${message}</span>`;
  document.body.appendChild(notification);

  requestAnimationFrame(() => {
    notification.style.transform = "translateY(0)";
    notification.style.opacity = "1";
  });

  setTimeout(() => {
    notification.style.transform = "translateY(20px)";
    notification.style.opacity = "0";
    setTimeout(() => notification.remove(), 300);
  }, 2200);
}
function navigateTo(page, pushState = true) {
  appState.currentPage = page;
  if (pushState) {
    // change the URL for every page
    history.pushState({ page }, "", `#${page}`);
  }
  const sections = [
    "search-filters-section",
    "meal-categories-section",
    "all-recipes-section",
    "meal-details",
    "products-section",
    "foodlog-section",
  ];
  sections.forEach((id) =>
    document.getElementById(id)?.classList.add("hidden"),
  );

  const header = document.getElementById("header");

  if (page === "meals") {
    if (header) header.style.display = "";
    [
      "search-filters-section",
      "meal-categories-section",
      "all-recipes-section",
    ].forEach((id) => document.getElementById(id)?.classList.remove("hidden"));
  } else if (page === "products") {
    if (header) header.style.display = "none";
    document.getElementById("products-section")?.classList.remove("hidden");
    if (!appState.products.length && components.productsGrid) {
      components.productsGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center py-52 text-gray-400">
          <i class="fa-solid fa-barcode text-5xl mb-4 text-gray-300"></i>
          <p class="text-lg font-semibold text-gray-500">Search for a product</p>
          <p class="text-sm mt-1">Use the search bar or enter a barcode above</p>
        </div>`;
    }
  } else if (page === "foodlog") {
    if (header) header.style.display = "none";
    document.getElementById("foodlog-section")?.classList.remove("hidden");
    components.renderFoodLog();
  }

  document.querySelectorAll("#sidebar .nav-link").forEach((link) => {
    const text = link.textContent.toLowerCase();
    const active =
      (page === "meals" && text.includes("meals")) ||
      (page === "products" && text.includes("scanner")) ||
      (page === "foodlog" && text.includes("log"));
    link.className = `nav-link flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
      active
        ? "bg-emerald-50 text-emerald-700 font-semibold"
        : "text-gray-600 hover:bg-gray-50 font-medium"
    }`;
  });

  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebar-overlay")?.classList.remove("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupEventListeners() {
  // Sidebar Links
  document.querySelectorAll("#sidebar .nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const text = link.textContent.toLowerCase();
      if (text.includes("meals")) navigateTo("meals");
      else if (text.includes("scanner") || text.includes("product"))
        navigateTo("products");
      else if (text.includes("food") || text.includes("log"))
        navigateTo("foodlog");
    });
  });

  // Mobile Drawer Toggle
  document.getElementById("header-menu-btn")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.add("open");
    document.getElementById("sidebar-overlay")?.classList.add("active");
  });
  document
    .getElementById("sidebar-close-btn")
    ?.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.remove("open");
      document.getElementById("sidebar-overlay")?.classList.remove("active");
    });
  document.getElementById("sidebar-overlay")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebar-overlay")?.classList.remove("active");
  });

  // Search & Filter Recipes
  document
    .getElementById("search-input")
    ?.addEventListener("input", async (e) => {
      components.recipesGrid.innerHTML = getLoadingSpinner();
      const data = await mealAPI.searchMeal(e.target.value.trim());
      const meals = data.results || [];
      appState.meals = meals;
      components.renderRecipes(meals);
    });

  document
    .getElementById("categories-grid")
    ?.addEventListener("click", async (e) => {
      const card = e.target.closest(".category-card");
      if (!card) return;
      const cat = card.dataset.category;
      appState.selectedCategory = appState.selectedCategory === cat ? "" : cat;
      components.renderCategories(appState.categories);
      components.recipesGrid.innerHTML = getLoadingSpinner();
      const data = appState.selectedCategory
        ? await mealAPI.filtermeals(appState.selectedCategory)
        : await mealAPI.searchMeal("");
      const meals = data.results || [];
      appState.meals = meals;
      components.renderRecipes(meals);
    });

  // View Toggle (Grid View vs List View)
  const gridViewBtn = document.getElementById("grid-view-btn");
  const listViewBtn = document.getElementById("list-view-btn");

  const updateViewButtons = (mode) => {
    if (mode === "list") {
      gridViewBtn?.classList.remove("bg-white", "shadow-sm");
      gridViewBtn?.querySelector("i")?.classList.remove("text-gray-700");
      gridViewBtn?.querySelector("i")?.classList.add("text-gray-500");

      listViewBtn?.classList.add("bg-white", "shadow-sm");
      listViewBtn?.querySelector("i")?.classList.remove("text-gray-500");
      listViewBtn?.querySelector("i")?.classList.add("text-gray-700");
    } else {
      listViewBtn?.classList.remove("bg-white", "shadow-sm");
      listViewBtn?.querySelector("i")?.classList.remove("text-gray-700");
      listViewBtn?.querySelector("i")?.classList.add("text-gray-500");

      gridViewBtn?.classList.add("bg-white", "shadow-sm");
      gridViewBtn?.querySelector("i")?.classList.remove("text-gray-500");
      gridViewBtn?.querySelector("i")?.classList.add("text-gray-700");
    }
  };

  gridViewBtn?.addEventListener("click", () => {
    if (appState.viewMode === "grid") return;
    appState.viewMode = "grid";
    updateViewButtons("grid");
    components.renderRecipes(appState.meals);
  });

  listViewBtn?.addEventListener("click", () => {
    if (appState.viewMode === "list") return;
    appState.viewMode = "list";
    updateViewButtons("list");
    components.renderRecipes(appState.meals);
  });

  // Click on Recipe Card -> Fetch Details & Analyze Nutrition
  document
    .getElementById("recipes-grid")
    ?.addEventListener("click", async (e) => {
      const card = e.target.closest(".recipe-card");
      if (!card) return;

      [
        "search-filters-section",
        "meal-categories-section",
        "all-recipes-section",
      ].forEach((id) => document.getElementById(id)?.classList.add("hidden"));

      const details = document.getElementById("meal-details");
      details?.classList.remove("hidden");
      details.innerHTML = getLoadingSpinner();
      window.scrollTo({ top: 0, behavior: "smooth" });

      const mealData = await mealAPI.getMealById(card.dataset.mealId);
      if (mealData.result) {
        const meal = mealData.result;

        const ingredientsList = (meal.ingredients || []).map((item) =>
          `${item.measure || ""} ${item.ingredient || ""}`.trim(),
        );

        const nutritionAnalysis = await nutritionAPI.analyzeRecipeNutrition(
          meal.name,
          ingredientsList,
          USDA_API_KEY,
        );

        meal.nutrition =
          nutritionAnalysis?.result ||
          nutritionAnalysis?.nutrition ||
          nutritionAnalysis?.perServing ||
          nutritionAnalysis ||
          null;
        appState.currentMeal = meal;

        components.renderMealDetails(meal);
      }
    });

  // Back Button & Log Meal Button in Meal Details & Product Log Buttons
  document.addEventListener("click", (e) => {
    if (e.target.closest("#back-to-meals-btn")) {
      navigateTo("meals");
      return;
    }

    const logMealBtn = e.target.closest("#log-meal-btn");
    if (logMealBtn) {
      e.preventDefault();
      const meal = appState.currentMeal || {
        name:
          document.querySelector("#meal-details h1")?.textContent?.trim() ||
          "Recipe Meal",
        thumbnail: document.querySelector("#meal-details img")?.src,
        nutrition: {
          calories: 485,
          protein: 42,
          carbs: 52,
          fat: 8,
        },
      };

      const nutrition = meal.nutrition || {};
      const calories = Math.round(Number(nutrition.calories)) || 485;
      const protein = Math.round(Number(nutrition.protein)) || 42;
      const carbs = Math.round(Number(nutrition.carbs)) || 52;
      const fat = Math.round(Number(nutrition.fat)) || 8;
      const mealName = meal.name || "Meal";

      appState.addToFoodLog({
        name: mealName,
        calories,
        protein,
        carbs,
        fat,
      });

      if (window.Swal) {
        window.Swal.fire({
          title: "Meal Logged!",
          html: `<p style="color: #4b5563; margin-bottom: 8px; font-size: 15px;"><b>${mealName}</b> has been added to your daily log.</p><p style="color: #10b981; font-weight: bold; font-size: 16px;">+${calories} calories</p>`,
          icon: "success",
          timer: 1800,
          showConfirmButton: false,
        });
      } else {
        showMessage(
          `✅ ${mealName} added to your food log! (+${calories} cal)`,
        );
      }
      return;
    }

    const logProductBtn = e.target.closest(".log-product-btn");
    if (logProductBtn) {
      e.preventDefault();
      e.stopPropagation();
      const card = logProductBtn.closest(".product-card");
      const imgEl = card?.querySelector("img");
      const name =
        logProductBtn.dataset.name ||
        card?.querySelector("h3")?.textContent?.trim() ||
        "Product";
      const calories = Math.round(Number(logProductBtn.dataset.calories)) || 0;
      const protein = Math.round(Number(logProductBtn.dataset.protein)) || 0;
      const carbs = Math.round(Number(logProductBtn.dataset.carbs)) || 0;
      const fat = Math.round(Number(logProductBtn.dataset.fat)) || 0;

      appState.addToFoodLog({
        name,
        calories,
        protein,
        carbs,
        fat,
        thumbnail: imgEl?.src,
      });

      if (window.Swal) {
        window.Swal.fire({
          title: "Product Logged!",
          html: `<p style="color: #4b5563; margin-bottom: 8px; font-size: 15px;"><b>${name}</b> has been added to your daily log.</p><p style="color: #10b981; font-weight: bold; font-size: 16px;">+${calories} calories</p>`,
          icon: "success",
          timer: 1800,
          showConfirmButton: false,
        });
      } else {
        showMessage(`✅ ${name} added to your food log! (+${calories} cal)`);
      }
      return;
    }
  });

  // Click on Product Card -> Show Product Detail Modal
  document.getElementById("products-grid")?.addEventListener("click", (e) => {
    if (e.target.closest(".log-product-btn")) return;

    const card = e.target.closest(".product-card");
    if (!card) return;

    const barcode = card.dataset.barcode;
    if (!barcode) return;

    const product = (appState.products || []).find(
      (p) => String(p.barcode || p.code || "") === String(barcode),
    );

    if (product) {
      components.showProductModal(product);
    }
  });

  // Search Products
  document
    .getElementById("search-product-btn")
    ?.addEventListener("click", async () => {
      const q = document.getElementById("product-search-input").value.trim();
      if (!q) return;
      components.productsGrid.innerHTML = getLoadingSpinner();
      const data = await productAPI.searchProducts(q);
      const products = data.results || data.products || [];
      appState.products = products;
      components.renderProducts(products);
    });

  // Lookup Barcode
  document
    .getElementById("lookup-barcode-btn")
    ?.addEventListener("click", async () => {
      const code = document.getElementById("barcode-input").value.trim();
      if (!code) return;
      components.productsGrid.innerHTML = getLoadingSpinner();
      const data = await productAPI.getProductByBarcode(code);
      const product = data.result || data.product || (data.name ? data : null);
      appState.products = product ? [product] : [];
      components.renderProducts(appState.products);
    });

  // Filter Products by Category
  document
    .getElementById("product-categories")
    ?.addEventListener("click", async (e) => {
      const btn = e.target.closest(".product-category-btn");
      if (!btn) return;
      const cat = btn.textContent.trim().toLowerCase();
      components.productsGrid.innerHTML = getLoadingSpinner();
      const data = await productAPI.getProductsByCategory(cat);
      const products = data.results || data.products || [];
      appState.products = products;
      components.renderProducts(products);
    });

  // Filter Products by Nutri-Score
  document.querySelectorAll(".nutri-score-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      const grade = btn.dataset.grade;
      document.querySelectorAll(".nutri-score-filter").forEach((b) => {
        b.classList.remove("bg-emerald-600", "text-white");
      });
      btn.classList.add("bg-emerald-600", "text-white");

      if (!grade) {
        components.renderProducts(appState.products);
      } else {
        const filtered = appState.products.filter(
          (p) =>
            (p.nutriscore_grade || p.nutrition_grades || "").toLowerCase() ===
            grade.toLowerCase(),
        );
        components.renderProducts(filtered);
      }
    });
  });

  // Food Log Interactions
  document
    .getElementById("logged-items-list")
    ?.addEventListener("click", (e) => {
      const delBtn = e.target.closest(".delete-log-item");
      if (!delBtn) return;
      appState.removeFoodLog(delBtn.dataset.id);
      components.renderFoodLog();
    });

  document.getElementById("clear-foodlog")?.addEventListener("click", () => {
    appState.clearFoodLog();
    components.renderFoodLog();
  });

  // Food Log Quick Action Buttons
  document.querySelectorAll(".quick-log-btn").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      if (idx === 0) navigateTo("meals");
      else if (idx === 1) navigateTo("products");
      else if (idx === 2) {
        Swal.fire({
          title: "Add Custom Food",
          html: `
            <input id="swal-name" class="swal2-input" placeholder="Food name">
            <input id="swal-cal" type="number" class="swal2-input" placeholder="Calories (kcal)">
            <input id="swal-prot" type="number" class="swal2-input" placeholder="Protein (g)">
            <input id="swal-carb" type="number" class="swal2-input" placeholder="Carbs (g)">
            <input id="swal-fat" type="number" class="swal2-input" placeholder="Fat (g)">
          `,
          focusConfirm: false,
          preConfirm: () => {
            const name = document.getElementById("swal-name").value;
            const calories = document.getElementById("swal-cal").value;
            const protein = document.getElementById("swal-prot").value;
            const carbs = document.getElementById("swal-carb").value;
            const fat = document.getElementById("swal-fat").value;
            if (!name) return Swal.showValidationMessage("Please enter a name");
            return { name, calories, protein, carbs, fat };
          },
        }).then((result) => {
          if (result.isConfirmed) {
            appState.addToFoodLog({
              name: result.value.name,
              calories: Number(result.value.calories) || 200,
              protein: Number(result.value.protein) || 10,
              carbs: Number(result.value.carbs) || 20,
              fat: Number(result.value.fat) || 5,
            });
            components.renderFoodLog();
          }
        });
      }
    });
  });
}

async function initApp() {
  const loadingOverlay = document.getElementById("app-loading-overlay");
  try {
    const [catData, mealData, areaData] = await Promise.all([
      mealAPI.getMealCategories(),
      mealAPI.searchMeal(""),
      mealAPI.getMealAreas(),
    ]);
    appState.categories = catData.results || [];
    appState.meals = mealData.results || [];
    appState.areas = areaData.results || areaData.areas || areaData || [];

    components.renderCategories(appState.categories);
    components.renderRecipes(appState.meals);
    renderAreaFilters(appState.areas);
    setupEventListeners();

    const hash = location.hash.replace("#", "");
    const validPages = ["meals", "products", "foodlog"];
    const startPage = validPages.includes(hash) ? hash : "meals";
    navigateTo(startPage, false);
    history.replaceState({ page: startPage }, "", `#${startPage}`);
  } catch (err) {
    console.error("Initialization failed:", err);
  } finally {
    if (loadingOverlay) {
      loadingOverlay.classList.add("opacity-0", "pointer-events-none");
      setTimeout(() => {
        loadingOverlay.style.display = "none";
      }, 500);
    }
  }
}

function renderAreaFilters(areas) {
  const container = document.querySelector(
    "#search-filters-section .flex.items-center.gap-3",
  );
  if (!container) return;

  container.innerHTML = "";

  const makeBtn = (label, area) => {
    const btn = document.createElement("button");
    btn.className = `area-filter-btn px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
      area === ""
        ? "bg-emerald-600 text-white"
        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }`;
    btn.dataset.area = area;
    btn.textContent = label;
    btn.addEventListener("click", async () => {
      appState.selectedArea = area;
      container.querySelectorAll(".area-filter-btn").forEach((b) => {
        const isActive = b.dataset.area === area;
        b.className = `area-filter-btn px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
          isActive
            ? "bg-emerald-600 text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`;
      });
      components.recipesGrid.innerHTML = getLoadingSpinner();
      const data = area
        ? await mealAPI.filtermeals("", area)
        : await mealAPI.searchMeal("");
      const meals = data.results || [];
      appState.meals = meals;
      components.renderRecipes(meals);
    });
    return btn;
  };

  container.appendChild(makeBtn("All Recipes", ""));

  const areaNames = areas.map((a) => a.name || a.strArea || a).filter(Boolean);
  areaNames.forEach((name) => container.appendChild(makeBtn(name, name)));
}

window.addEventListener("popstate", (e) => {
  const page = e.state?.page || "meals";
  navigateTo(page, false);
});

initApp();
