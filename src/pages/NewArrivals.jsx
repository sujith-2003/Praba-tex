import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const NewArrivalsPage = () => {
  const [newArrivals, setNewArrivals] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch from localStorage
    const stored = JSON.parse(localStorage.getItem("textileData")) || [];
    // Sort newest first (latest added at the end, so reverse it)
    const recent = [...stored].reverse();
    setNewArrivals(recent);
  }, []);

  if (newArrivals.length === 0)
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        No new arrivals found.
      </div>
    );

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-800">New Arrivals</h2>
          <p className="text-gray-500 mt-2">
            Discover the latest additions to our collection — freshly added and ready for you.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {newArrivals.map((item, index) => (
            <div
              key={item.id || index}
              onClick={() => navigate(`/product/${item.id}`)}
              className="bg-gray-50 border rounded-xl shadow-sm hover:shadow-lg transition-transform hover:-translate-y-1 cursor-pointer"
            >
              {/* Image */}
              <div className="h-60 w-full bg-gray-100 flex items-center justify-center overflow-hidden rounded-t-xl">
                {item.colorImages && Object.keys(item.colorImages).length > 0 ? (
                  <img
                    src={item.colorImages[Object.keys(item.colorImages)[0]][0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-gray-400 text-sm">No Image</div>
                )}
              </div>

              {/* Details */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-800 truncate">
                  {item.title || "Unnamed Product"}
                </h3>
                <p className="text-xs text-gray-500 truncate">
                  {item.category} • {item.subCategory}
                </p>

                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-indigo-700 font-bold text-lg">
                    ₹{item.sellingPrice || item.price}
                  </span>
                  {item.discount && (
                    <span className="text-gray-400 line-through text-sm">
                      ₹{item.price}
                    </span>
                  )}
                </div>

                {item.discount && (
                  <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded">
                    {item.discount}% OFF
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewArrivalsPage;