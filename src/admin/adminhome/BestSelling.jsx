import React, { useEffect, useState } from "react";
import { Search, Package, Trash2, Crown } from "lucide-react";

const BestSelling = () => {
  const [bestSelling, setBestSelling] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // 🟢 Load all products + best selling initially
  useEffect(() => {
    const storedProducts = JSON.parse(localStorage.getItem("textileData")) || [];
    const storedBest = JSON.parse(localStorage.getItem("bestSelling")) || [];

    setAllProducts(storedProducts);
    setBestSelling(syncBestSelling(storedBest, storedProducts));
  }, []);

  // 🧩 Sync logic between bestSelling and textileData
  const syncBestSelling = (bestList, productList) => {
    const validList = bestList.filter((b) =>
      productList.some((p) => p.id === b.id)
    );

    const updatedList = validList.map((b) => {
      const latest = productList.find((p) => p.id === b.id);
      return latest ? { ...latest } : b;
    });

    localStorage.setItem("bestSelling", JSON.stringify(updatedList));
    return updatedList;
  };

  // 🟢 Watch for textileData changes in localStorage
  useEffect(() => {
    const interval = setInterval(() => {
      const storedProducts = JSON.parse(localStorage.getItem("textileData")) || [];
      const storedBest = JSON.parse(localStorage.getItem("bestSelling")) || [];
      setAllProducts(storedProducts);
      setBestSelling(syncBestSelling(storedBest, storedProducts));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // 🟢 Add a product to best selling list
  const addBestSelling = () => {
    if (!selectedProductId) {
      alert("Please select a product to add.");
      return;
    }

    const alreadyAdded = bestSelling.find((p) => p.id === selectedProductId);
    if (alreadyAdded) {
      alert("This product is already marked as Best Selling!");
      return;
    }

    const selectedProduct = allProducts.find((p) => p.id === selectedProductId);
    if (!selectedProduct) {
      alert("Invalid product selected.");
      return;
    }

    const updatedList = [...bestSelling, selectedProduct];
    setBestSelling(updatedList);
    localStorage.setItem("bestSelling", JSON.stringify(updatedList));

    alert(`✅ Added "${selectedProduct.title}" to Best Selling list.`);
    setSelectedProductId("");
  };

  // 🟠 Remove product manually
  const removeBestSelling = (id) => {
    const updatedList = bestSelling.filter((p) => p.id !== id);
    setBestSelling(updatedList);
    localStorage.setItem("bestSelling", JSON.stringify(updatedList));
    alert("🗑️ Product removed from Best Selling list.");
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
    const isDhotiOrCombo = product.collection === "Dhoti Set" || product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids) return { type: "Age", data: Object.keys(product.stockDetails || {}).join(", ") };
    if (isDhotiOrCombo) return { type: "Size", data: Object.keys(product.stockDetails || {}).join(", ") };
    if (isSaree) return { type: "Meter", data: Object.keys(product.stockDetails || {}).map(m => `${m}m`).join(", ") };
    
    return { type: "Size", data: Object.keys(product.stockDetails || {}).join(", ") };
  };

  // 🧮 Get color information
  const getColorInfo = (product) => {
    if (!product.stockDetails) return "—";
    
    const allColors = new Set();
    Object.values(product.stockDetails).forEach(sizeData => {
      if (typeof sizeData === "object") {
        Object.keys(sizeData).forEach(color => allColors.add(color));
      }
    });
    
    return Array.from(allColors).join(", ") || "—";
  };

  // Filter available products for dropdown (exclude already added ones)
  const availableProducts = allProducts.filter(
    product => !bestSelling.some(bs => bs.id === product.id)
  );

  // Filter best selling products by search
  const filteredBestSelling = bestSelling.filter(product =>
    product.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.collection?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Best Selling Manager</h1>
          <p className="text-sm text-gray-500">
            Highlight top-selling products on your storefront
          </p>
        </div>
        <div className="flex items-center gap-2 mt-3 sm:mt-0">
          <Crown className="w-6 h-6 text-yellow-500" />
          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
            {bestSelling.length} Products
          </span>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* 🔹 Add Product Section */}
          <div className="bg-white shadow-lg rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Add Best Selling Product
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Product
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                >
                  <option value="">Choose a product to feature...</option>
                  {availableProducts.length > 0 ? (
                    availableProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.id} — {product.title} ({product.collection})
                      </option>
                    ))
                  ) : (
                    <option disabled>No available products to add</option>
                  )}
                </select>
              </div>

              <button
                onClick={addBestSelling}
                disabled={!selectedProductId}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4" />
                Add to Best Selling
              </button>
            </div>
          </div>

          {bestSelling.length > 0 && (
            <div className="w-full">
              <button
                onClick={() => {
                  localStorage.setItem("bestSelling", JSON.stringify(bestSelling));
                  alert("✅ Best Selling list saved successfully!");
                }}
                className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center gap-2 mx-auto"
              >
                <Crown className="w-4 h-4" />
                Save Best Selling List
              </button>
            </div>
          )}

          {/* 🔹 Best Selling List */}
          <div className="bg-white shadow-lg rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">
                Featured Best Selling Products
              </h2>
              
              <div className="relative mt-3 sm:mt-0 sm:w-64">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search best selling..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {filteredBestSelling.length === 0 ? (
              <div className="text-center py-12">
                <Crown className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg font-medium">
                  {bestSelling.length === 0 
                    ? "No best-selling products yet" 
                    : "No products match your search"
                  }
                </p>
                <p className="text-gray-400 mt-2">
                  {bestSelling.length === 0 
                    ? "Add products to feature them as best sellers" 
                    : "Try adjusting your search terms"
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredBestSelling.map((product) => {
                  const stockTypeInfo = getStockTypeInfo(product);
                  const colorInfo = getColorInfo(product);
                  const totalQuantity = getTotalQuantity(product);
                  
                  return (
                    <div
                      key={product.id}
                      className="border-2 border-yellow-200 rounded-xl p-5 bg-gradient-to-br from-yellow-50 to-white shadow-sm hover:shadow-md transition-all duration-300"
                    >
                      {/* Product Header */}
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-gray-800 text-lg leading-tight">
                            {product.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            ID: {product.id}
                          </p>
                        </div>
                        <button
                          onClick={() => removeBestSelling(product.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition"
                          title="Remove from Best Selling"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Collection Badge */}
                      <div className="mb-3">
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                          {product.collection}
                        </span>
                      </div>

                      {/* Stock Status */}
                      <div className="mb-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.stock === "In Stock"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.stock || "—"}
                        </span>
                      </div>

                      {/* Price Information */}
                      <div className="mb-4">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-gray-900">
                            ₹{product.sellingPrice || product.price || 0}
                          </span>
                          {product.discount && product.discount > 0 && (
                            <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded-full">
                              {product.discount}% OFF
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Product Details */}
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span className="font-medium">Colors:</span>
                          <span className="text-gray-800">{colorInfo}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium">{stockTypeInfo.type}:</span>
                          <span className="text-gray-800">{stockTypeInfo.data || "—"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium">Quantity:</span>
                          <span className="text-gray-800">
                            {totalQuantity > 0 ? (
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                                {totalQuantity} units
                              </span>
                            ) : (
                              "—"
                            )}
                          </span>
                        </div>
                        {product.instructionId && (
                          <div className="flex justify-between">
                            <span className="font-medium">Instruction:</span>
                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
                              {product.instructionId}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      {product.description && (
                        <div className="mt-4 pt-3 border-t border-gray-200">
                          <p className="text-sm text-gray-500 line-clamp-2">
                            {product.description}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BestSelling;