import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";

const Collection = () => {
  const [activeCollections, setActiveCollections] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const { name } = useParams();
  const navigate = useNavigate();

  const formatName = (str) => str.replace(/_/g, " ");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("globalControls")) || {};
    const active = [];

    Object.keys(stored).forEach((key) => {
      if (key.startsWith("Collections.")) {
        const collectionData = stored[key];
        let isEnabled = false;
        
        if (typeof collectionData === "boolean") {
          isEnabled = !collectionData;
        } else if (collectionData && typeof collectionData === "object") {
          isEnabled = collectionData.enabled !== false;
        }

        if (isEnabled) {
          const colName = key.replace("Collections.", "");
          const formattedName = formatName(colName);
          const image = collectionData.image || "";

          active.push({
            name: formattedName,
            image: image,
            rawName: colName,
          });
        }
      }
    });

    setActiveCollections(active);
  }, []);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wishlist")) || [];
    setWishlist(saved);
  }, []);

  const toggleWishlist = (col) => {
    const updated = wishlist.includes(col.rawName)
      ? wishlist.filter((item) => item !== col.rawName)
      : [...wishlist, col.rawName];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
  };

  if (name) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {name.replace(/-/g, " ")}
          </h1>
          <p className="text-gray-500 mb-6">
            Products under this collection will appear here.
          </p>
          <button
            onClick={() => navigate("/collection")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            ← Back to All Collections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Active Collections
        </h1>
        <p className="text-gray-500 mb-8">
          Explore all currently active product collections.
        </p>

        {activeCollections.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {activeCollections.map((col, index) => {
              const isWishlisted = wishlist.includes(col.rawName);

              return (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md hover:border-indigo-300 transition-all duration-300 group relative"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(col);
                    }}
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-500 transition-colors z-10"
                  >
                    {isWishlisted ? (
                      <FaHeart className="text-red-500 text-lg" />
                    ) : (
                      <FaRegHeart className="text-lg" />
                    )}
                  </button>

                  <div
                    onClick={() =>
                      navigate(
                        `/collection/${col.name
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`
                      )
                    }
                    className="h-40 bg-gray-100 overflow-hidden cursor-pointer"
                  >
                    {col.image ? (
                      <img
                        src={col.image}
                        alt={col.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <div className="text-center text-gray-400">
                          <div className="text-2xl mb-1">📁</div>
                          <div className="text-xs">No Image</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-4 text-center">
                    <h3 className="font-medium text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {col.name}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-16">
            <div className="text-6xl mb-4">📂</div>
            <p className="text-lg mb-2">No active collections found</p>
            <p className="text-sm">
              Please enable some collections in the Admin Panel.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Collection;