import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const PrabhaHotCol = () => {
  const [bestSelling, setBestSelling] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch from localStorage
    const stored = JSON.parse(localStorage.getItem("bestSelling")) || [];
    setBestSelling(stored);
  }, []);

  if (bestSelling.length === 0)
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        No best-selling products found.
      </div>
    );

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 uppercase tracking-wide">
            Best Selling Products
          </h2>
          <p className="text-gray-500 mt-2">
            Explore our most popular and high-demand collections.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {bestSelling.map((item, index) => (
            <div
              key={item.id || index}
              onClick={() => navigate(`/product/${item.id}`)}
              className="group flex flex-col cursor-pointer"
            >
              {/* Product Image */}
              <div className="relative w-full aspect-square overflow-hidden rounded-xl bg-gray-50 shadow-sm hover:shadow-lg transition-all duration-300">
                {item.colorImages && Object.keys(item.colorImages).length > 0 ? (
                  <img
                    src={item.colorImages[Object.keys(item.colorImages)[0]][0]}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                    No Image
                  </div>
                )}

                {item.discount && (
                  <span className="absolute top-2 left-2 bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded">
                    {item.discount}% OFF
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="mt-3 space-y-1 text-left">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  {item.category || "Collection"}
                </p>
                <h3 className="text-sm sm:text-base text-gray-900 font-medium truncate">
                  {item.title || "Unnamed Product"}
                </h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-indigo-700 font-bold text-lg">
                    ₹{item.sellingPrice || item.price}
                  </span>
                  {item.discount && (
                    <span className="text-gray-400 line-through text-sm">
                      ₹{item.price}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrabhaHotCol;
