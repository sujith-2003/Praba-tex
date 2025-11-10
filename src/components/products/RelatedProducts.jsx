import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";

const RelatedProducts = ({ currentProduct }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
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
    if (!currentProduct) return;

    const all = JSON.parse(localStorage.getItem("textileData")) || [];
    const filtered = all.filter(
      (p) =>
        p.id !== currentProduct.id &&
        p.gender === currentProduct.gender &&
        p.category === currentProduct.category &&
        p.subCategory === currentProduct.subCategory &&
        p.type === currentProduct.type
    );

    setRelatedProducts(filtered.slice(-6));
  }, [currentProduct]);

  if (!relatedProducts.length) return null;

  return (
    <div className="bg-white border border-gray-200 mt-8 p-6 rounded-2xl shadow-sm">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
        Related Products
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {relatedProducts.map((p) => {
          const isWishlisted = isInWishlist(p.id);
          const firstImage = p.colorImages && Object.keys(p.colorImages).length > 0 
            ? Object.values(p.colorImages)[0][0] 
            : null;

          return (
            <div
              key={p.id}
              onClick={() => navigate(`/product/${p.id}`)}
              className="bg-gray-50 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer relative"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(p);
                }}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors z-10"
              >
                {isWishlisted ? (
                  <FaHeart className="text-red-500" />
                ) : (
                  <FaRegHeart />
                )}
              </button>
              
              <div className="aspect-square bg-gray-100 overflow-hidden">
                {firstImage ? (
                  <img
                    src={firstImage}
                    alt={p.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    📷
                  </div>
                )}
              </div>
              
              <div className="p-3 text-center">
                <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2">
                  {p.title}
                </h3>
                <p className="text-gray-500 text-xs mt-1">{p.subCategory}</p>
                <span className="text-indigo-600 font-bold text-sm sm:text-base block mt-1">
                  ₹{p.sellingPrice || p.price}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RelatedProducts;