import React, { useEffect, useState } from "react";

const Banner = () => {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("bannerData")) || [];
    setBanners(stored);
  }, []);

  // Auto-slide every 4 seconds
  useEffect(() => {
    if (banners.length === 0) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [banners]);

  if (banners.length === 0) {
    return (
      <div className="w-full h-[20vh] sm:h-[50vh] flex items-center justify-center bg-gray-100">
        <h2 className="text-gray-500 text-lg sm:text-2xl font-semibold text-center px-4">
          No banner uploaded yet
        </h2>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[20vh] sm:h-[50vh] md:h-[70vh] relative overflow-hidden">
      {/* Slideshow Images */}
      {banners.map((banner, index) => (
        <div
          key={index}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <a
            href={banner.link || "#"}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={banner.image}
              alt={`Banner ${index + 1}`}
              className="w-full h-full object-contain sm:object-cover"
            />
          </a>
        </div>
      ))}

      {/* Dots Navigation */}
      <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all ${
              index === current ? "bg-white scale-125" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Banner;
