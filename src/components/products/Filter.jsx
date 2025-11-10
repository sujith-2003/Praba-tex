import React, { useState, useEffect } from "react";

const Filter = ({ allProducts = [], onFilter }) => {
  const [filters, setFilters] = useState({
    color: "",
    priceRange: "",
    stock: "",
    size: "",
  });

  const [availableColors, setAvailableColors] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);

  useEffect(() => {
    const colors = new Set();
    const sizes = new Set();

    allProducts.forEach((p) => {
      if (p.colors) {
        p.colors.split(",").forEach((c) => colors.add(c.trim()));
      }
      if (p.size) {
        p.size.split(",").forEach((s) => sizes.add(s.trim()));
      }
    });

    setAvailableColors([...colors].sort());
    setAvailableSizes([...sizes].sort());
  }, [allProducts]);

  const handleChange = (name, value) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const clearFilter = (name) => {
    const newFilters = { ...filters, [name]: "" };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  return (
    <div className="space-y-6">
      {/* Color Filter */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-semibold text-gray-900">
            Color
          </label>
          {filters.color && (
            <button
              onClick={() => handleChange("color", "")}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          {availableColors.length > 0 ? (
            availableColors.map((color, idx) => {
              const isSelected =
                filters.color?.toLowerCase() === color.toLowerCase();

              return (
                <button
                  key={idx}
                  onClick={() => handleChange("color", isSelected ? "" : color)}
                  className={`flex items-center gap-2 border rounded-full px-3 py-1.5 text-sm transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-gray-300 hover:border-indigo-400"
                  }`}
                >
                  {/* Color Circle */}
                  <span
                    className="w-5 h-5 rounded-full border border-gray-300"
                    style={{ backgroundColor: color.toLowerCase() }}
                  ></span>

                  {/* Color Name */}
                  <span className="capitalize">{color}</span>
                </button>
              );
            })
          ) : (
            <p className="text-gray-500 text-sm italic">No colors available</p>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-semibold text-gray-900">
            Price Range
          </label>
          {filters.priceRange && (
            <button
              onClick={() => handleChange("priceRange", "")}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "Under ₹500", value: "0-499" },
            { label: "₹500 - ₹999", value: "500-999" },
            { label: "₹1,000 - ₹1,999", value: "1000-1999" },
            { label: "₹2,000 & Above", value: "2000+" },
          ].map((price, idx) => {
            const isSelected = filters.priceRange === price.value;

            return (
              <button
                key={idx}
                onClick={() =>
                  handleChange("priceRange", isSelected ? "" : price.value)
                }
                className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold"
                    : "border-gray-300 text-gray-700 hover:border-indigo-400"
                }`}
              >
                {price.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stock Status */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-semibold text-gray-900">
            Stock Status
          </label>
          {filters.stock && (
            <button
              onClick={() => handleChange("stock", "")}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: "In Stock", value: "In Stock", color: "bg-green-500" },
            { label: "Low Stock", value: "Low Stock", color: "bg-yellow-500" },
            {
              label: "Out of Stock",
              value: "Out of Stock",
              color: "bg-red-500",
            },
          ].map((stock, idx) => {
            const isSelected = filters.stock === stock.value;

            return (
              <button
                key={idx}
                onClick={() =>
                  handleChange("stock", isSelected ? "" : stock.value)
                }
                className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-full border transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold"
                    : "border-gray-300 text-gray-700 hover:border-indigo-400"
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full ${stock.color} ${
                    isSelected ? "ring-2 ring-indigo-300" : ""
                  }`}
                ></span>
                {stock.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size / Age */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-semibold text-gray-900">
            Size / Age
          </label>
          {filters.size && (
            <button
              onClick={() => handleChange("size", "")}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {availableSizes.length > 0 ? (
            availableSizes.map((size, idx) => {
              const isSelected = filters.size === size;

              return (
                <button
                  key={idx}
                  onClick={() => handleChange("size", isSelected ? "" : size)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold"
                      : "border-gray-300 text-gray-700 hover:border-indigo-400"
                  }`}
                >
                  {size}
                </button>
              );
            })
          ) : (
            <p className="text-gray-500 text-sm italic">No sizes available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Filter;
