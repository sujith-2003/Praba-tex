import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";

const Categories = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [collections, setCollections] = useState([]);

  // Load collections from localStorage.globalControls
  useEffect(() => {
    const loadCollections = () => {
      const stored = JSON.parse(localStorage.getItem("globalControls")) || {};
      const activeCollections = [];

      Object.keys(stored).forEach((key) => {
        if (key.startsWith("Collections.")) {
          const collectionData = stored[key];
          
          // Handle both old boolean format and new object format
          let isEnabled = false;
          
          if (typeof collectionData === 'boolean') {
            // Old format: false = enabled, true = disabled
            isEnabled = !collectionData;
          } else if (collectionData && typeof collectionData === 'object') {
            // New format: {enabled: true/false, image: ""}
            isEnabled = collectionData.enabled !== false;
          }
          
          if (isEnabled) {
            const collectionName = key.replace("Collections.", "").replace(/_/g, " ");
            const image = collectionData.image || "";
            
            activeCollections.push({
              name: collectionName,
              image: image,
              // Generate a random price for display (you can remove this if not needed)
              price: Math.floor(Math.random() * 499 + 5000)
            });
          }
        }
      });

      setCollections(activeCollections);
    };

    loadCollections();
    
    // Listen for storage changes
    const handleStorageChange = () => loadCollections();
    window.addEventListener('storage', handleStorageChange);
    
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const featuredCategories = collections.slice(0, 15);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -500 : 500,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current && collections.length > 0) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: 500, behavior: "smooth" });
        }
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [collections.length]);

  return (
    <section className="relative py-12 px-4 sm:px-10 md:px-20 bg-white">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <h2 className="md:text-4xl text-lg sm:text-xl tracking-[0.15em] text-gray-800 font-medium uppercase">
          Featured Collections
        </h2>
        <button
          onClick={() => navigate("/collection")}
          className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300 underline underline-offset-4 cursor-pointer"
        >
          VIEW ALL
        </button>
      </div>

      {/* Slider Container */}
      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-200 p-2 rounded-full shadow-sm hover:bg-gray-50"
        >
          <FaAngleLeft className="text-gray-700 w-5 h-5" />
        </button>

        {/* Scrollable Cards */}
        <div
          ref={scrollRef}
          className="flex gap-1 overflow-x-auto scroll-smooth scrollbar-hide px-10"
        >
          {featuredCategories.length > 0 ? (
            featuredCategories.map((item, index) => (
              <div
                key={index}
                onClick={() =>
                  navigate(`/collection/${item.name.toLowerCase().replace(/\s+/g, "-")}`)
                }
                className="flex-shrink-0 w-[250px] md:w-[280px] cursor-pointer group"
              >
                <div className="w-full aspect-[3/4] overflow-hidden bg-gray-50">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <div className="text-center text-gray-400">
                        <div className="text-4xl mb-2">📁</div>
                        <div className="text-sm">{item.name}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 text-left space-y-1">
                  <p className="text-xs tracking-wide text-gray-500 uppercase">
                    Collection
                  </p>
                  <p className="text-sm sm:text-base text-gray-900 font-light">
                    {item.name}
                  </p>
                  {/* <p className="text-sm text-gray-600 font-light">
                    Starting from ₹{item.price}
                  </p> */}
                </div>
              </div>
            ))
          ) : (
            // Empty state when no collections are available
            <div className="flex-shrink-0 w-full text-center py-12">
              <div className="text-6xl mb-4">📂</div>
              <p className="text-lg text-gray-500 mb-2">No collections available</p>
              <p className="text-sm text-gray-400">
                Enable collections in Admin Panel to see them here
              </p>
            </div>
          )}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-200 p-2 rounded-full shadow-sm hover:bg-gray-50"
        >
          <FaAngleRight className="text-gray-700 w-5 h-5" />
        </button>
      </div>
    </section>
  );
};

export default Categories;