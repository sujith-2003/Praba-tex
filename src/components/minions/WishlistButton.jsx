import React, { useEffect, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";

const WishlistButton = ({ product, iconOnly = false }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    try {
      const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      const found = wishlist.some((item) => item.id === product.id);
      setIsWishlisted(found);
    } catch (error) {
      console.error("Error reading wishlist:", error);
    }
  }, [product.id]);

  const toggleWishlist = () => {
    try {
      let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

      if (isWishlisted) {
        wishlist = wishlist.filter((item) => item.id !== product.id);
        setIsWishlisted(false);
      } else {
        const exists = wishlist.some((item) => item.id === product.id);
        if (!exists) {
          wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
          });
        }
        setIsWishlisted(true);
      }

      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (error) {
      if (error.name === "QuotaExceededError") {
        alert("Your wishlist storage is full. Please remove some items.");
      } else {
        console.error("Error updating wishlist:", error);
      }
    }
  };

  if (iconOnly) {
    return (
      <button
        onClick={toggleWishlist}
        className="absolute top-3 right-3 sm:top-5 sm:right-5 bg-white/80 backdrop-blur-sm rounded-full p-2 sm:p-3 shadow-md hover:scale-110 transition-all"
        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        {isWishlisted ? (
          <FaHeart className="text-pink-500 text-lg sm:text-2xl" />
        ) : (
          <FaRegHeart className="text-gray-700 text-lg sm:text-2xl" />
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggleWishlist}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl border font-medium transition-all duration-300 shadow-sm bg-white ${
        isWishlisted
          ? "text-pink-600 border-pink-300"
          : "text-gray-900 border-gray-300 hover:border-pink-400"
      }`}
    >
      {isWishlisted ? (
        <FaHeart className="text-pink-500" />
      ) : (
        <FaRegHeart className="text-gray-800" />
      )}
      <span>{isWishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
    </button>
  );
};

export default WishlistButton;
