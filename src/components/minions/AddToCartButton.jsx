import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useNavigate } from "react-router-dom";

const AddToCartButton = ({
  product,
  selectedSize,
  selectedColor,
  quantity,
  darkMode = false,
  className = "",
}) => {
  const buttonRef = useRef(null);
  const shirtRef = useRef(null);
  const cartRef = useRef(null);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const shirt = shirtRef.current;
    const cart = cartRef.current;

    const handlePointerDown = () => {
      if (button.classList.contains("active") || isAdding) return;
      gsap.to(button, {
        "--background-scale": 0.97,
        duration: 0.15,
      });
    };

    const handleClick = (e) => {
      e.preventDefault();
      if (button.classList.contains("active") || isAdding) return;

      // ✅ Validation
      if (!product || !selectedSize || !selectedColor) {
        alert("Please select size and color");
        return;
      }

      const stockQuantity =
        parseInt(product.stockDetails[selectedSize]?.[selectedColor]?.quantity) ||
        0;

      if (stockQuantity === 0) {
        alert("This item is out of stock!");
        return;
      }

      if (quantity > stockQuantity) {
        alert(`Only ${stockQuantity} items available in stock!`);
        return;
      }

      setIsAdding(true);
      button.classList.add("active");

      // ✅ Get existing cart safely
      let existingCart = [];
      try {
        existingCart = JSON.parse(localStorage.getItem("cart")) || [];
      } catch {
        existingCart = [];
      }

      // ✅ Update or add item
      const existingItemIndex = existingCart.findIndex(
        (item) =>
          item.id === product.id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
      );

      if (existingItemIndex !== -1) {
        existingCart[existingItemIndex].quantity += quantity;
      } else {
        existingCart.push({
          id: product.id,
          title: product.title,
          price: product.sellingPrice || product.price,
          originalPrice: product.price,
          discount: product.discount,
          selectedSize,
          selectedColor,
          quantity,
          image:
            product.stockDetails[selectedSize][selectedColor].images?.[0] || "",
          collection: product.collection,
        });
      }

      // ✅ Save to localStorage safely (prevent QuotaExceededError)
      try {
        const slimmedCart = existingCart.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          image: item.image,
          collection: item.collection,
        }));

        localStorage.setItem("cart", JSON.stringify(slimmedCart));

        // ✅ Notify navbar
        window.dispatchEvent(new Event("cartUpdated"));
      } catch (error) {
        if (error.name === "QuotaExceededError") {
          console.warn("⚠️ LocalStorage quota exceeded, clearing old cart data");
          alert(
            "Your cart is too large to save. Some items may not be stored. Please remove old items."
          );
          localStorage.removeItem("cart");
        } else {
          console.error("Error saving cart:", error);
        }
      }

      // ✅ GSAP animations
      gsap.to(button, {
        keyframes: [
          { "--background-scale": 0.97, duration: 0.15 },
          {
            "--background-scale": 1,
            delay: 0.125,
            duration: 1.2,
            ease: "elastic.out(1, 0.6)",
          },
        ],
      });

      if (shirt) {
        gsap.to(shirt, {
          keyframes: [
            { scale: 1, y: -42, duration: 0.4 },
            { y: -40, duration: 0.3 },
            { y: 16, scale: 0.9, duration: 0.25 },
            { scale: 0, duration: 0.3 },
          ],
        });
      }

      if (cart) {
        gsap.to(cart, {
          keyframes: [
            {
              clipPath:
                "polygon(0 0, 100% 0, calc(100% - 3px) 12px, 3px 12px)",
              delay: 0.9,
              duration: 0.06,
            },
            { y: 2, duration: 0.1 },
            {
              "--cart-tick-offset": "0px",
              y: 0,
              duration: 0.2,
              onComplete() {
                button.style.overflow = "hidden";
              },
            },
            { x: 52, rotation: -15, duration: 0.2 },
            {
              x: 104,
              rotation: 0,
              duration: 0.2,
              clearProps: true,
              onComplete() {
                button.style.overflow = "hidden";
                button.style.setProperty("--text-o", 0);
                button.style.setProperty("--text-x", "0px");
                button.style.setProperty("--cart-x", "-104px");
              },
            },
            {
              "--text-o": 1,
              "--text-x": "12px",
              "--cart-x": "-48px",
              scale: 0.75,
              duration: 0.25,
              clearProps: true,
              onComplete() {
                button.classList.remove("active");
                setIsAdding(false);

                // ✅ Show success message
                const successMessage = document.createElement("div");
                successMessage.className =
                  "fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
                successMessage.textContent = `Added ${quantity} item(s) to cart!`;
                document.body.appendChild(successMessage);

                setTimeout(() => {
                  successMessage.style.opacity = "0";
                  successMessage.style.transition = "opacity 0.5s";
                  setTimeout(
                    () => document.body.removeChild(successMessage),
                    500
                  );
                }, 2000);
              },
            },
          ],
        });
      }

      gsap.to(button, {
        keyframes: [{ "--text-o": 0, duration: 0.3 }],
      });
    };

    button.addEventListener("pointerdown", handlePointerDown);
    button.addEventListener("click", handleClick);

    return () => {
      button.removeEventListener("pointerdown", handlePointerDown);
      button.removeEventListener("click", handleClick);
    };
  }, [product, selectedSize, selectedColor, quantity, isAdding]);

  const buttonStyles = darkMode
    ? {
        "--background-default": "#fff",
        "--background-hover": "#F2F2F9",
        "--text-color": "#17171B",
        "--cart": "#17171B",
        "--cart-tick-color": "#FF328B",
        "--shirt-color": "#fff",
        "--shirt-logo": "#17171B",
      }
    : {
        "--background-default": "#17171B",
        "--background-hover": "#0A0A0C",
        "--text-color": "#fff",
        "--cart": "#fff",
        "--cart-tick-color": "#FF328B",
        "--shirt-color": "#17171B",
        "--shirt-logo": "#fff",
      };

  return (
    <div
      className={`flex justify-center items-center ${
        darkMode ? "bg-gray-900" : ""
      } w-full ${className}`}
    >
      <button
        ref={buttonRef}
        className="relative w-40 h-12 cursor-pointer font-semibold transition-all duration-300"
        style={{
          ...buttonStyles,
          "--background-scale": 1,
          "--text-o": 1,
          "--text-x": "12px",
          "--cart-x": "-48px",
          "--cart-y": "0px",
          "--cart-rotate": "0deg",
          "--cart-scale": 0.75,
          "--cart-clip": "0px",
          "--cart-clip-x": "0px",
          "--cart-tick-offset": "10px",
          "--shirt-y": "-16px",
          "--shirt-scale": 0,
        }}
      >
        <span
          className="relative z-10 text-sm font-semibold"
          style={{
            color: "var(--text-color)",
            opacity: "var(--text-o)",
            transform: `translateX(var(--text-x)) translateZ(0)`,
          }}
        >
          Add to cart
        </span>

        {/* Shirt Animation */}
        <div
          className="shirt absolute left-1/2 top-0 -mt-3 -ml-3 pointer-events-none"
          ref={shirtRef}
          style={{
            transform: `translateY(var(--shirt-y)) scale(var(--shirt-scale))`,
            transformOrigin: "50% 100%",
          }}
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              d="M4.99997 3L8.99997 1.5C8.99997 1.5 10.6901 3 12 3C13.3098 3 15 1.5 15 1.5L19 3L22.5 8L19.5 10.5L19 9.5L17.1781 18.6093C17.062 19.1901 16.778 19.7249 16.3351 20.1181C15.4265 20.925 13.7133 22.3147 12 23C10.2868 22.3147 8.57355 20.925 7.66487 20.1181C7.22198 19.7249 6.93798 19.1901 6.82183 18.6093L4.99997 9.5L4.5 10.5L1.5 8L4.99997 3Z"
              fill="var(--shirt-color)"
            />
          </svg>
        </div>

        {/* Cart Animation */}
        <div
          className="cart absolute left-1/2 top-2.5 -ml-4.5 pointer-events-none"
          ref={cartRef}
          style={{
            transform: `translate(var(--cart-x), var(--cart-y)) rotate(var(--cart-rotate)) scale(var(--cart-scale)) translateZ(0)`,
          }}
        >
          <div
            className="absolute w-5.5 h-3 left-1.75 top-1.75"
            style={{
              background: "var(--cart)",
              clipPath:
                "polygon(0 0, 22px 0, calc(22px - var(--cart-clip-x)) var(--cart-clip), var(--cart-clip-x) var(--cart-clip))",
            }}
          />
        </div>

        <div
          className="absolute top-0 right-0 bottom-0 left-0 rounded-md"
          style={{
            background: "var(--background, var(--background-default))",
            transform: `scaleX(var(--background-scale)) translateZ(0)`,
          }}
        />
      </button>
    </div>
  );
};

export default AddToCartButton;
