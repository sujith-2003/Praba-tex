import React, { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaYoutube, FaInstagram } from "react-icons/fa";

const Experiance = () => {
  const [media, setMedia] = useState({ youtube: [], shorts: [], reels: [] });

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("mediaLinks")) || [];
    const youtube = stored.filter((m) => m.type === "YouTube");
    const shorts = stored.filter((m) => m.type === "YouTube Shorts");
    const reels = stored.filter((m) => m.type === "Instagram Reels");
    setMedia({ youtube, shorts, reels });
  }, []);

  const getEmbedUrl = (url) => {
    if (!url) return "";
    if (url.includes("youtube.com/watch?v=")) {
      const id = url.split("v=")[1]?.split("&")[0];
      return `https://www.youtube.com/embed/${id}`;
    } else if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split("?")[0];
      return `https://www.youtube.com/embed/${id}`;
    } else if (url.includes("instagram.com/reel/")) {
      const id = url.split("/reel/")[1]?.split("/")[0];
      return `https://www.instagram.com/reel/${id}/embed`;
    } else if (url.includes("instagram.com/shorts/")) {
      const id = url.split("/shorts/")[1]?.split("/")[0];
      return `https://www.instagram.com/shorts/${id}/embed`;
    }
    return url;
  };

  const scroll = (ref, direction) => {
    if (!ref.current) return;
    const { scrollLeft, clientWidth } = ref.current;
    const scrollAmount = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
    ref.current.scrollTo({ left: scrollAmount, behavior: "smooth" });
  };

  const YoutubeRef = useRef(null);
  const ShortsRef = useRef(null);
  const ReelsRef = useRef(null);

  const Section = ({ title, icon, items, refScroll }) => (
    <div className="relative my-12">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
        {icon} {title}
      </h2>

      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => scroll(refScroll, "left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow-lg p-3 rounded-full z-10 hover:scale-110 transition"
        >
          <FaChevronLeft className="text-gray-700" />
        </button>

        {/* Carousel */}
        <div
          ref={refScroll}
          className="flex overflow-x-auto gap-4 scrollbar-hide scroll-smooth px-10"
        >
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item.id}
                className="min-w-[300px] sm:min-w-[350px] md:min-w-[400px] bg-white shadow-lg rounded-xl overflow-hidden flex-shrink-0"
              >
                <iframe
                  src={getEmbedUrl(item.url)}
                  title={item.type}
                  className="w-full aspect-video"
                  allow="autoplay; encrypted-media"
                ></iframe>
                <div className="p-3 flex justify-between items-center text-sm">
                  <span className="font-semibold text-indigo-600">{item.type}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      item.isLive
                        ? "bg-red-100 text-red-600 border border-red-200"
                        : "bg-gray-100 text-gray-500 border border-gray-200"
                    }`}
                  >
                    {item.isLive ? "🔴 Live" : "📹 Recorded"}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 italic text-sm ml-10">No videos yet</p>
          )}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll(refScroll, "right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow-lg p-3 rounded-full z-10 hover:scale-110 transition"
        >
          <FaChevronRight className="text-gray-700" />
        </button>
      </div>
    </div>
  );

  return (
    <section className="py-16 px-6 sm:px-10 bg-gradient-to-b from-indigo-50 via-white to-indigo-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-800">
            <span className="text-indigo-600">Live & Media</span> Showcase
          </h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto text-sm sm:text-base">
            Watch YouTube Live Streams, Shorts, and Instagram Reels directly on this page.
          </p>
        </div>

        <Section
          title="YouTube Live & Videos"
          icon={<FaYoutube className="text-red-600 text-xl" />}
          items={media.youtube}
          refScroll={YoutubeRef}
        />
        <Section
          title="YouTube Shorts"
          icon={<FaYoutube className="text-red-500 text-xl" />}
          items={media.shorts}
          refScroll={ShortsRef}
        />
        <Section
          title="Instagram Reels"
          icon={<FaInstagram className="text-pink-500 text-xl" />}
          items={media.reels}
          refScroll={ReelsRef}
        />
      </div>

      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
};

export default Experiance;
