import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Filter from "./Filter";
import { SlidersHorizontal, X } from "lucide-react";
import { FaHeart, FaRegHeart } from "react-icons/fa";

const Products = () => {
  const { collection } = useParams();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wishlist")) || [];
    setWishlist(saved);
  }, []);

  const toggleWishlist = (product) => {
    const updated = wishlist.some(item => item.id === product.id)
      ? wishlist.filter(item => item.id !== product.id)
      : [...wishlist, product];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
    // Trigger custom event to update navbar
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("textileData")) || [];
    
    if (collection) {
      const collectionName = collection.replace(/-/g, " ");
      const matched = data.filter(
        (p) => p.collection?.toLowerCase() === collectionName.toLowerCase()
      );
      setAllProducts(matched);
      setFilteredProducts(matched);
    } else {
      setAllProducts(data);
      setFilteredProducts(data);
    }
  }, [collection]);

  const handleFilterChange = (filters) => {
    let updated = [...allProducts];

    if (filters.color)
      updated = updated.filter((p) =>
        p.colors?.toLowerCase().includes(filters.color.toLowerCase())
      );

    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split("-");
      updated = updated.filter((p) => {
        const price = parseFloat(p.sellingPrice || p.price);
        if (filters.priceRange === "2000+") return price >= 2000;
        return price >= parseFloat(min) && price <= parseFloat(max);
      });
    }

    if (filters.stock)
      updated = updated.filter((p) => p.stock === filters.stock);

    if (filters.size)
      updated = updated.filter((p) =>
        p.size?.toLowerCase().includes(filters.size.toLowerCase())
      );

    setFilteredProducts(updated);
  };

  const clearFilters = () => setFilteredProducts(allProducts);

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

  const getStockTypeInfo = (product) => {
    const isKids = product.collection === "Kids & Pattu Pavadi Set";
    const isDhotiOrCombo = product.collection === "Dhoti Set" || product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids) return { type: "Age", data: Object.keys(product.stockDetails || {}).join(", ") };
    if (isDhotiOrCombo) return { type: "Size", data: Object.keys(product.stockDetails || {}).join(", ") };
    if (isSaree) return { type: "Meter", data: Object.keys(product.stockDetails || {}).map(m => `${m}m`).join(", ") };
    
    return { type: "Size", data: Object.keys(product.stockDetails || {}).join(", ") };
  };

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

  const getFirstImage = (product) => {
    if (!product.colorImages || Object.keys(product.colorImages).length === 0) {
      return null;
    }
    
    const firstColor = Object.keys(product.colorImages)[0];
    return product.colorImages[firstColor]?.[0] || null;
  };

  const pageTitle = collection 
    ? collection.replace(/-/g, " ")
    : "All Products";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowFilters(false)}
          />
          <div className="absolute top-0 left-0 w-80 h-full bg-white shadow-xl overflow-y-auto animate-in slide-in-from-left duration-300">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Filters</h2>
              <button
                onClick={() => setShowFilters(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-4">
              <Filter allProducts={allProducts} onFilter={handleFilterChange} />
            </div>
          </div>
        </div>
      )}

      <div className="hidden lg:flex w-72 bg-white flex-col border-r border-gray-200 sticky top-0 h-screen overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Filters</h2>
          <button
            onClick={clearFilters}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Clear
          </button>
        </div>
        <div className="p-4">
          <Filter allProducts={allProducts} onFilter={handleFilterChange} />
        </div>
      </div>

      <div className="flex-1 flex flex-col h-screen">
        <div className="bg-white sticky top-0 z-40 shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 capitalize">
                {pageTitle}
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">
                {filteredProducts.length} products found
                {collection && (
                  <span className="font-medium text-gray-800">
                    {" "}in {pageTitle}
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={() => setShowFilters(true)}
              className="lg:hidden flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm shadow hover:bg-indigo-700 transition-all"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {filteredProducts.length > 0 ? (
            <>
              <div className="grid gap-4 sm:hidden">
                {filteredProducts.map((product) => {
                  const totalQuantity = getTotalQuantity(product);
                  const stockTypeInfo = getStockTypeInfo(product);
                  const colorInfo = getColorInfo(product);
                  const firstImage = getFirstImage(product);
                  const isWishlisted = isInWishlist(product.id);
                  
                  return (
                    <div
                      key={product.id}
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex cursor-pointer"
                    >
                      <div className="aspect-square w-32 flex-shrink-0 bg-gray-100 relative">
                        {firstImage ? (
                          <img
                            src={firstImage}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-400">
                            📷
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product);
                          }}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors z-10"
                        >
                          {isWishlisted ? (
                            <FaHeart className="text-red-500" />
                          ) : (
                            <FaRegHeart />
                          )}
                        </button>
                      </div>

                      <div className="flex-1 p-3">
                        <h3 className="font-semibold text-gray-900 line-clamp-2">
                          {product.title || "Untitled Product"}
                        </h3>
                        <p className="text-gray-500 text-xs mt-1">
                          {product.collection}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-indigo-600 font-semibold text-base">
                            ₹{product.sellingPrice || product.price}
                          </span>
                          {product.discount && product.discount > 0 && (
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                              {product.discount}% OFF
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">
                            {stockTypeInfo.type}: {stockTypeInfo.data}
                          </span>
                          {totalQuantity > 0 && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                              {totalQuantity} left
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs mt-2 font-medium ${
                            product.stock === "In Stock"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {product.stock}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => {
                  const totalQuantity = getTotalQuantity(product);
                  const stockTypeInfo = getStockTypeInfo(product);
                  const colorInfo = getColorInfo(product);
                  const firstImage = getFirstImage(product);
                  const isWishlisted = isInWishlist(product.id);
                  
                  return (
                    <div
                      key={product.id}
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer group"
                    >
                      <div className="relative bg-gray-100 aspect-square">
                        {firstImage ? (
                          <img
                            src={firstImage}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-400">
                            📷
                          </div>
                        )}
                        {product.discount && product.discount > 0 && (
                          <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                            {product.discount}% OFF
                          </div>
                        )}
                        {totalQuantity > 0 && (
                          <div className="absolute top-12 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                            {totalQuantity} left
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(product);
                          }}
                          className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors z-10"
                        >
                          {isWishlisted ? (
                            <FaHeart className="text-red-500" />
                          ) : (
                            <FaRegHeart />
                          )}
                        </button>
                      </div>

                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-indigo-600 transition-colors h-[60px]">
                          {product.title}
                        </h3>
                        <p className="text-gray-500 text-sm mt-1">
                          {product.collection}
                        </p>
                        
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>{stockTypeInfo.type}:</span>
                            <span className="font-medium">{stockTypeInfo.data}</span>
                          </div>
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>Colors:</span>
                            <span className="font-medium line-clamp-1 max-w-[100px]">{colorInfo}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div>
                            <span className="text-lg font-bold text-indigo-700">
                              ₹{product.sellingPrice || product.price}
                            </span>
                            {product.discount && product.discount > 0 && (
                              <span className="text-sm text-gray-500 line-through ml-2">
                                ₹{product.price}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs font-medium px-2 py-1 rounded-full ${
                              product.stock === "In Stock"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {product.stock}
                          </p>
                        </div>

                        {product.instructionId && (
                          <div className="mt-2">
                            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">
                              {product.instructionId}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-200">
              <div className="max-w-md mx-auto">
                <div className="text-6xl mb-4">😕</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600 mb-6">
                  {allProducts.length === 0 
                    ? `No products available in ${pageTitle}`
                    : "No products match your filter criteria"
                  }
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  {allProducts.length === 0 ? "Browse All Products" : "Clear Filters"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;