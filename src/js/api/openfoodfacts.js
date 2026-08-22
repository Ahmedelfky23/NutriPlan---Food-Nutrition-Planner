const mainUrl = "https://nutriplan-api.vercel.app/api";

export class ProductAPI {
  async request(endpoint) {
    try {
      const res = await fetch(`${mainUrl}${endpoint}`);
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error("ProductAPI Error:", err);
      throw err;
    }
  }

  async searchProducts(query, page = 1, limit = 24) {
    const endpoint = `/products/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
    return await this.request(endpoint);
  }

  async getProductByBarcode(barcode) {
    const endpoint = `/products/barcode/${barcode}`;
    return await this.request(endpoint);
  }

  async getProductCategories() {
    const endpoint = `/products/categories`;
    return await this.request(endpoint);
  }

  async getProductsByCategory(category) {
    const endpoint = `/products/category/${encodeURIComponent(category)}`;
    return await this.request(endpoint);
  }
}
