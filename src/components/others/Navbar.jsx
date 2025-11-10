import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import SearchBar from "../minions/SearchBar";
import logo from "../../assets/images/logo.png";
import { gsap } from "gsap";

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const quoteRef = useRef(null);
  const navigate = useNavigate();

  // Quotes for the scrolling banner
  const quotes = [
    "🛍️ Free Shipping on Orders Above ₹999!",
    "🎁 Special Discounts for Bulk Orders!",
    "⭐ Premium Quality Products Guaranteed!",
    "🚚 Fast Delivery Across India!",
    "💯 100% Customer Satisfaction!",
    "👑 Best Traditional Wear Collection!"
  ];

  // Updated nav items with direct routes
  const navItems = [
    { name: "Home", path: "/" },
    { name: "Collection", path: "/collection" },
    { name: "Prabha Hot Collection", path: "/prabhaHotCollection" },
    { name: "New Arrivals", path: "/newarrivals" },
    { name: "Below 499", path: "/below499" },
    { name: "Offers", path: "/offers" },
  ];

  // Quote animation
  useEffect(() => {
    if (quoteRef.current && quotes.length > 0) {
      const quoteWidth = quoteRef.current.scrollWidth;
      gsap.set(quoteRef.current, { x: 0 });
      const animation = gsap.to(quoteRef.current, {
        x: -quoteWidth / 2,
        duration: 20,
        ease: "none",
        repeat: -1,
      });
      return () => animation.kill();
    }
  }, []);

  // Scroll to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 250) setShowScrollTop(true);
      else setShowScrollTop(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load wishlist count from localStorage
  useEffect(() => {
    const updateWishlistCount = () => {
      try {
        const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
        if (Array.isArray(wishlist)) {
          setWishlistCount(wishlist.length);
        } else {
          // Reset wishlist if it's not an array
          localStorage.setItem("wishlist", JSON.stringify([]));
          setWishlistCount(0);
        }
      } catch (error) {
        console.error("Error parsing wishlist from localStorage:", error);
        localStorage.setItem("wishlist", JSON.stringify([]));
        setWishlistCount(0);
      }
    };

    // Initial load
    updateWishlistCount();

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === "wishlist") {
        updateWishlistCount();
      }
    };

    // Listen for custom event
    const handleWishlistUpdate = () => {
      updateWishlistCount();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, []);

  // Load cart count from localStorage
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        if (Array.isArray(cart)) {
          const totalItems = cart.reduce((sum, item) => {
            // Ensure item has a quantity property and it's a number
            const quantity = parseInt(item.quantity) || 1;
            return sum + quantity;
          }, 0);
          setCartCount(totalItems);
        } else {
          // Reset cart if it's not an array
          localStorage.setItem("cart", JSON.stringify([]));
          setCartCount(0);
        }
      } catch (error) {
        console.error("Error parsing cart from localStorage:", error);
        localStorage.setItem("cart", JSON.stringify([]));
        setCartCount(0);
      }
    };

    // Initial load
    updateCartCount();

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === "cart") {
        updateCartCount();
      }
    };

    // Listen for custom event
    const handleCartUpdate = () => {
      updateCartCount();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSearch = () => setIsSearchOpen(!isSearchOpen);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="w-full relative bg-white z-50 shadow-sm">
      {/* Quote bar */}
      <div className="w-full bg-red-800">
        <div className="relative inset-0 w-full flex justify-center items-center overflow-hidden py-2 text-white">
          <div
            ref={quoteRef}
            className="flex whitespace-nowrap space-x-10 text-sm font-medium"
          >
            {quotes.concat(quotes).map((q, i) => (
              <span key={i}>{q}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="bg-white backdrop-blur-xl shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-4 sm:px-6">
          {/* Left: Hamburger + Logo */}
          <div className="flex items-center space-x-4">
            <button
              className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
              onClick={toggleMobileMenu}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-gray-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>

            {/* Logo */}
            <NavLink to="/" className="flex items-center">
              <img src={logo} alt="Logo" className="w-28 h-auto" />
            </NavLink>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.path)}
                className="font-medium text-gray-700 hover:text-red-600 transition-all duration-200 py-2 px-1 relative group"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-red-600 transition-all duration-200 group-hover:w-full"></span>
              </button>
            ))}
          </div>

          {/* Right side icons (Search, Wishlist, Account, Cart) */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <button
              onClick={toggleSearch}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition"
              title="Search"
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

            {/* Wishlist */}
            <button
              onClick={() => handleNavClick("/wishlist")}
              className="relative p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition"
              title="Wishlist"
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
                  d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-8.682a4.5 4.5 0 010-6.364z"
                />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border border-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </button>

            {/* Account */}
            <button
              onClick={() => handleNavClick("/account")}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition"
              title="Account"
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </button>

            {/* Cart */}
            <button
              onClick={() => handleNavClick("/cartpage")}
              className="relative p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition"
              title="Cart"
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
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border border-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Search bar */}
      {isSearchOpen && (
        <div className="bg-white shadow-lg border-b border-gray-100 py-4 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto">
            <SearchBar variant="expanded" />
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white shadow-lg border-t border-gray-100 px-6 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item.path)}
              className="block w-full text-left text-gray-800 font-medium hover:text-red-600 hover:bg-red-50 py-3 px-4 rounded-lg transition-colors"
            >
              {item.name}
            </button>
          ))}

          {/* Mobile-only additional links */}
          <div className="border-t border-gray-200 mt-4 pt-4">
            <button
              onClick={() => handleNavClick("/account")}
              className="flex items-center w-full text-left text-gray-800 font-medium hover:text-red-600 hover:bg-red-50 py-3 px-4 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              My Account
            </button>

            <button
              onClick={() => handleNavClick("/wishlist")}
              className="flex items-center w-full text-left text-gray-900 font-medium hover:text-red-600 hover:bg-red-50 py-3 px-4 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-8.682a4.5 4.5 0 010-6.364z"
                />
              </svg>
              Wishlist ({wishlistCount})
            </button>

            <button
              onClick={() => handleNavClick("/cartpage")}
              className="flex items-center w-full text-left text-gray-800 font-medium hover:text-red-600 hover:bg-red-50 py-3 px-4 rounded-lg transition-colors"
            >
              <svg
                className="w-5 h-5 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              Cart ({cartCount})
            </button>
          </div>
        </div>
      )}

      {/* Scroll-to-top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-red-600 text-white p-3 rounded-full shadow-lg hover:bg-red-700 transition-all z-[9999]"
          title="Go to top"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}
    </nav>
  );
};

export default Navbar;