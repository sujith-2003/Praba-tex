import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ---------------- Desktop / Navbar Search ----------------
const SearchBar = ({ variant = "default", onSearch }) => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [productData, setProductData] = useState([]);
  const navigate = useNavigate();

  // ✅ Load textileData from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("textileData")) || [];
    setProductData(stored);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      if (onSearch) onSearch(query.trim());
      else navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery("");
      setIsFocused(false);
    }
  };

  const handleClear = () => setQuery("");

  // ✅ Dynamic suggestions
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const lower = query.toLowerCase();
    const uniqueSet = new Set();

    productData.forEach((item) => {
      if (item.title?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.title}`);
      if (item.id?.toString().toLowerCase().includes(lower))
      uniqueSet.add(`${item.id}`);
    });

    setSuggestions([...uniqueSet].slice(0, 6));
  }, [query, productData]);

  const variants = {
    default: "w-full max-w-2xl",
    compact: "w-80",
    full: "w-full",
    navbar: "w-full md:w-96",
  };

  return (
    <div className={`relative ${variants[variant]}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div
          className={`relative flex items-center transition-all duration-200 ${
            isFocused
              ? "ring-2 ring-blue-500 ring-opacity-50"
              : "ring-1 ring-gray-300"
          } bg-white rounded-lg shadow-sm hover:shadow-md`}
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 150)}
            placeholder="Search by category, type, or title..."
            className="w-full pl-5 pr-12 py-3 text-gray-900 placeholder-gray-500 bg-transparent border-0 focus:outline-none focus:ring-0 rounded-lg"
          />

          <div className="absolute right-1 flex items-center space-x-1">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}

            <button
              type="submit"
              disabled={!query.trim()}
              className="p-2 text-gray-400 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 rounded-md hover:bg-blue-50"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </form>

      {isFocused && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-60 overflow-y-auto">
          <div className="py-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  const clean = suggestion.replace(/\s\([^)]*\)$/, "");
                  setQuery(clean);
                  setIsFocused(false);
                  navigate(`/search?q=${encodeURIComponent(clean)}`);
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ---------------- Mobile Search ----------------
export const MobileSearchBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [productData, setProductData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("textileData")) || [];
    setProductData(stored);
  }, []);

  // Generate suggestions live
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const lower = query.toLowerCase();
    const uniqueSet = new Set();

    productData.forEach((item) => {
      if (item.category?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.category} (Category)`);
      if (item.subCategory?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.subCategory} (Sub Category)`);
      if (item.type?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.type} (Type)`);
      if (item.title?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.title} (Title)`);
    });

    setSuggestions([...uniqueSet].slice(0, 6));
  }, [query, productData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery("");
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-full transition-colors duration-200"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </button>
    );
  }

  return (
    <div className="md:hidden fixed top-0 left-0 right-0 bg-white p-3 shadow-lg border-b z-50">
      <form
        onSubmit={handleSubmit}
        className="flex items-center bg-gray-50 border border-gray-300 rounded-lg px-3 py-2"
      >
        <svg
          className="w-5 h-5 text-gray-400 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products..."
          className="flex-1 bg-transparent text-gray-800 outline-none placeholder-gray-500"
        />
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="ml-3 text-gray-600 hover:text-blue-600 font-medium"
        >
          Cancel
        </button>
      </form>

      {/* Mobile suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-white mt-2 rounded-lg shadow-md border border-gray-200 max-h-60 overflow-y-auto">
          {suggestions.map((suggestion, i) => (
            <button
              key={i}
              onClick={() => {
                const clean = suggestion.replace(/\s\([^)]*\)$/, "");
                navigate(`/search?q=${encodeURIComponent(clean)}`);
                setIsOpen(false);
                setQuery("");
              }}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;