import React, { useEffect, useState } from "react";
import { Search, Package, Trash2, Pencil, Filter } from "lucide-react";

const GlobalProducts = ({ setActivePage, setSelectedProductId }) => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [filters, setFilters] = useState({
    stock: "",
    collection: "",
    productId: "",
    instructionId: "",
  });
  const [availableCollections, setAvailableCollections] = useState([]);

  // 🔹 Load data from localStorage
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("textileData")) || [];
    setProducts(data);
    setFiltered(data);
  }, []);

  // 🔹 Load Available Collections from globalControls
  // 🔹 Load Available Collections from globalControls
  useEffect(() => {
    const loadCollections = () => {
      const globalControls =
        JSON.parse(localStorage.getItem("globalControls")) || {};

      // Get enabled collections from the new object format
      const enabledCollections = [];

      // Check all collection keys that start with "Collections."
      Object.keys(globalControls).forEach((key) => {
        if (key.startsWith("Collections.")) {
          const collectionData = globalControls[key];

          // Handle both old boolean format and new object format
          let isEnabled = false;

          if (typeof collectionData === "boolean") {
            // Old format: false = enabled, true = disabled
            isEnabled = !collectionData;
          } else if (collectionData && typeof collectionData === "object") {
            // New format: {enabled: true/false, image: ""}
            isEnabled = collectionData.enabled !== false; // default to true if not specified
          }

          if (isEnabled) {
            // Extract collection name and format it properly
            const collectionName = key
              .replace("Collections.", "")
              .replace(/_/g, " ")
              .trim();

            if (collectionName) {
              enabledCollections.push(collectionName);
            }
          }
        }
      });

      setAvailableCollections(enabledCollections);
    };

    loadCollections();

    // Also load when storage changes
    const handleStorageChange = () => loadCollections();
    window.addEventListener("storage", handleStorageChange);

    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // 🔹 Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Apply filters dynamically
  useEffect(() => {
    let result = [...products];

    if (filters.stock)
      result = result.filter(
        (item) =>
          item.stock && item.stock.toLowerCase() === filters.stock.toLowerCase()
      );

    if (filters.collection)
      result = result.filter(
        (item) =>
          item.collection &&
          item.collection
            .toLowerCase()
            .includes(filters.collection.toLowerCase())
      );

    if (filters.productId)
      result = result.filter((item) =>
        item.id.toLowerCase().includes(filters.productId.toLowerCase())
      );

    if (filters.instructionId)
      result = result.filter((item) =>
        (item.instructionId || "")
          .toLowerCase()
          .includes(filters.instructionId.toLowerCase())
      );

    setFiltered(result);
  }, [filters, products]);

  // 🔹 Delete product
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    setFiltered(updated);
    localStorage.setItem("textileData", JSON.stringify(updated));
    alert("🗑️ Product deleted successfully!");
  };

  // 🔹 Edit product
  const handleEdit = (id) => {
    // Store the product ID to be edited in localStorage
    localStorage.setItem("lastEditedProductId", id);
    setActivePage("edit-product");
  };

  // 🧮 Calculate total quantity of all sizes/colors
  const getTotalQuantity = (product) => {
    if (!product.stockDetails || product.stock !== "In Stock") return 0;

    return Object.values(product.stockDetails).reduce((sum, sizeData) => {
      if (typeof sizeData === "object") {
        const colorSum = Object.values(sizeData).reduce(
          (acc, colorData) =>
            acc + (colorData.quantity ? parseInt(colorData.quantity) : 0),
          0
        );
        return sum + colorSum;
      }
      return sum;
    }, 0);
  };

  // 🧮 Get stock type based on collection (same logic as ProductInput)
  const getStockTypeInfo = (product) => {
    const isKids = product.collection === "Kids & Pattu Pavadi Set";
    const isDhotiOrCombo =
      product.collection === "Dhoti Set" ||
      product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids)
      return {
        type: "Age",
        data: Object.keys(product.stockDetails || {}).join(", "),
      };
    if (isDhotiOrCombo)
      return {
        type: "Size",
        data: Object.keys(product.stockDetails || {}).join(", "),
      };
    if (isSaree)
      return {
        type: "Meter",
        data: Object.keys(product.stockDetails || {})
          .map((m) => `${m}m`)
          .join(", "),
      };

    return {
      type: "Size",
      data: Object.keys(product.stockDetails || {}).join(", "),
    };
  };

  // 🧮 Get color information
  const getColorInfo = (product) => {
    if (!product.stockDetails) return "—";

    const allColors = new Set();
    Object.values(product.stockDetails).forEach((sizeData) => {
      if (typeof sizeData === "object") {
        Object.keys(sizeData).forEach((color) => allColors.add(color));
      }
    });

    return Array.from(allColors).join(", ") || "—";
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ======= HEADER ======= */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              Product Management
            </h1>
            <p className="text-sm text-gray-500">
              Manage and view all products in your inventory
            </p>
          </div>
        </div>

        <button
          onClick={() => setActivePage("add-product")}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2"
        >
          <Package className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* ======= FILTERS ======= */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stock Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Stock Status
            </label>
            <select
              name="stock"
              value={filters.stock}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Stock</option>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          {/* Collection Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Collection
            </label>
            <select
              name="collection"
              value={filters.collection}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Collections</option>
              {availableCollections.map((col, index) => (
                <option key={index} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          {/* Product ID */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Product ID
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="productId"
                value={filters.productId}
                onChange={handleFilterChange}
                placeholder="Search by ID..."
                className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Instruction ID */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Instruction ID
            </label>
            <div className="relative">
              <Filter className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="instructionId"
                value={filters.instructionId}
                onChange={handleFilterChange}
                placeholder="Search instruction..."
                className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-3 text-sm text-gray-600">
          Showing {filtered.length} of {products.length} products
        </div>
      </div>

      {/* ======= TABLE ======= */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="overflow-x-auto border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-indigo-100 text-gray-800">
              <tr>
                <th className="p-3 border font-semibold">#</th>
                <th className="p-3 border font-semibold">Product ID</th>
                <th className="p-3 border font-semibold">Title</th>
                <th className="p-3 border font-semibold">Collection</th>
                <th className="p-3 border font-semibold">Stock</th>
                <th className="p-3 border font-semibold">Price</th>
                <th className="p-3 border font-semibold">Sizes/Ages/Meters</th>
                <th className="p-3 border font-semibold">Quantity</th>
                <th className="p-3 border font-semibold">Instruction</th>
                <th className="p-3 border font-semibold text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item, index) => {
                  const stockTypeInfo = getStockTypeInfo(item);
                  const colorInfo = getColorInfo(item);
                  const totalQuantity = getTotalQuantity(item);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 transition duration-150 border"
                    >
                      <td className="p-3 text-gray-700 font-medium border">
                        {index + 1}
                      </td>
                      <td className="p-3 font-semibold text-indigo-600 border">
                        {item.id}
                      </td>
                      <td className="p-3 border">
                        <div className="font-medium text-gray-800">
                          {item.title || "—"}
                        </div>
                      </td>
                      <td className="p-3 border">
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          {item.collection || "—"}
                        </span>
                      </td>
                      <td className="p-3 border">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.stock === "In Stock"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {item.stock || "—"}
                        </span>
                      </td>
                      <td className="p-3 border">
                        <div className="font-semibold text-gray-900">
                          ₹{item.sellingPrice || item.price || 0}
                        </div>
                        {item.discount && item.discount > 0 && (
                          <div className="text-xs text-green-600">
                            {item.discount}% off
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-sm text-gray-600 border">
                        <div className="font-medium">{stockTypeInfo.type}:</div>
                        <div className="text-xs mt-1">
                          {stockTypeInfo.data || "—"}
                        </div>
                      </td>
                      <td className="p-3 text-center border">
                        {totalQuantity > 0 ? (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                            {totalQuantity}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="p-3 border">
                        {item.instructionId ? (
                          <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                            {item.instructionId}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="p-3 text-center space-x-1 border">
                        <button
                          onClick={() => handleEdit(item.id)}
                          className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs hover:bg-blue-700 transition font-medium"
                          title="Edit Product"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-md text-xs hover:bg-red-600 transition font-medium"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="11" className="text-center text-gray-500 p-8">
                    <div className="flex flex-col items-center justify-center">
                      <Package className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-lg font-medium text-gray-500">
                        No products found
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        {products.length === 0
                          ? "Get started by adding your first product"
                          : "Try adjusting your filters to see more results"}
                      </p>
                      {products.length === 0 && (
                        <button
                          onClick={() => setActivePage("add-product")}
                          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                        >
                          + Add Your First Product
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GlobalProducts;
