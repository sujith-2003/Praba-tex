import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RelatedProducts from "./RelatedProducts";
import WishlistButton from "../minions/WishlistButton";
import AddToCartButton from "../minions/AddToCartButton";
import ShareButton from "../minions/ShareButton";

const ProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [instruction, setInstruction] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("textileData")) || [];
    const productData = id
      ? data.find((p) => p.id === id)
      : data[data.length - 1];

    if (productData) {
      setProduct(productData);

      const sizes = Object.keys(productData.stockDetails || {});
      if (sizes.length > 0) setSelectedSize(sizes[0]);

      if (productData.instructionId) {
        const instructions =
          JSON.parse(localStorage.getItem("adminInstructions")) || [];
        const foundInstruction = instructions.find(
          (i) => i.id === productData.instructionId
        );
        setInstruction(foundInstruction);
      }
    }
  }, [id]);

  useEffect(() => {
    if (product && selectedSize && product.stockDetails) {
      const colorsForSize = Object.keys(product.stockDetails[selectedSize] || {});
      if (colorsForSize.length > 0) {
        setSelectedColor(colorsForSize[0]);
        setSelectedImageIndex(0);
      } else {
        setSelectedColor(null);
      }
    }
  }, [selectedSize, product]);

  if (!product) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-600 text-sm sm:text-base">
        No product found 😕
      </div>
    );
  }

  const availableSizes = Object.keys(product.stockDetails || {});
  const availableColors = selectedSize
    ? Object.keys(product.stockDetails[selectedSize] || {})
    : [];
  const selectedImages =
    selectedSize && selectedColor
      ? product.stockDetails[selectedSize]?.[selectedColor]?.images || []
      : [];
  const stockQuantity =
    selectedSize && selectedColor
      ? parseInt(product.stockDetails[selectedSize]?.[selectedColor]?.quantity) ||
        0
      : 0;

  const getStockTypeLabel = () => {
    const isKids = product.collection === "Kids & Pattu Pavadi Set";
    const isDhotiOrCombo =
      product.collection === "Dhoti Set" ||
      product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids) return "Age Range";
    if (isDhotiOrCombo) return "Size";
    if (isSaree) return "Meter";
    return "Size";
  };

  const stockTypeLabel = getStockTypeLabel();

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value >= 1 && value <= stockQuantity) {
      setQuantity(value);
    }
  };

  const getAllColors = () => {
    const allColors = new Set();
    Object.values(product.stockDetails || {}).forEach((sizeData) => {
      Object.keys(sizeData).forEach((color) => allColors.add(color));
    });
    return Array.from(allColors);
  };

  const allColors = getAllColors();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="space-y-3 sm:space-y-12">
        {/* Product Preview Section */}
        <div className="flex flex-col lg:flex-row bg-white overflow-hidden">
          <div className="w-full lg:w-1/2 flex items-center justify-center p-3 sm:p-4 relative">
            <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center overflow-hidden rounded-2xl shadow-md bg-gray-50">
              {selectedImages?.length > 0 ? (
                <img
                  src={selectedImages[selectedImageIndex || 0]}
                  alt={`${selectedColor}-main`}
                  className="w-full h-auto object-contain transition-transform duration-500"
                />
              ) : (
                <div className="text-center p-6 text-gray-500 flex flex-col items-center justify-center">
                  <div className="text-3xl sm:text-4xl mb-2">📷</div>
                  <p className="text-xs sm:text-sm">No Image Available</p>
                </div>
              )}
              {selectedImages?.length > 1 && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent pt-3 pb-2 sm:pt-5 sm:pb-3">
                  <div className="flex gap-1.5 sm:gap-2 px-2 sm:px-4 justify-center">
                    {selectedImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-md border-2 overflow-hidden transition-all duration-300 ${
                          selectedImageIndex === idx
                            ? "border-white scale-105 shadow-md"
                            : "border-gray-300 hover:border-white hover:scale-105"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${selectedColor}-${idx}`}
                          className="w-full h-auto object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Product Info Section */}
          <div className="w-full lg:w-1/2 p-4 sm:p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-gray-200 bg-white relative">
            <div className="space-y-4 sm:space-y-5">
              {/* Title and Description */}
              <div className="relative">
                <div className="absolute top-0 right-0 flex gap-2">
                  <WishlistButton product={product} iconOnly />
                </div> 
                <div className="absolute top-20 right-5 flex gap-2"> 
                  <ShareButton title={product.title} />
                </div>
                <h1 className="text-lg sm:text-2xl font-bold text-gray-900 leading-snug pr-20">
                  {product.title || "Unnamed Product"}
                </h1>
                {product.description && (
                  <p className="text-gray-600 text-xs sm:text-sm mt-2 leading-relaxed h-[60px] overflow-hidden">
                    {product.description}
                  </p>
                )}
              </div>

              {/* Price and Discount */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-3 sm:p-4 rounded-xl border border-gray-200 flex items-baseline gap-2 sm:gap-3">
                <span className="text-xl sm:text-2xl font-bold">
                  ₹{product.sellingPrice || product.price}
                </span>
                {product.discount && product.discount > 0 && (
                  <>
                    <span className="text-sm sm:text-lg text-gray-500 line-through">
                      ₹{product.price}
                    </span>
                    <span className="bg-red-100 text-red-800 text-xs sm:text-sm font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
                      {product.discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Sizes */}
              {availableSizes.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 text-base sm:text-lg mb-2">
                    Select {stockTypeLabel}
                  </h3>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {availableSizes.map((size) => {
                      const totalStockForSize = Object.values(
                        product.stockDetails[size] || {}
                      ).reduce(
                        (sum, colorData) =>
                          sum + (parseInt(colorData.quantity) || 0),
                        0
                      );

                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          disabled={totalStockForSize === 0}
                          className={`py-1 sm:py-2 px-2 border-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                            selectedSize === size
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                              : totalStockForSize === 0
                              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                              : "bg-white text-gray-700 border-gray-300 hover:border-indigo-400"
                          }`}
                        >
                          {stockTypeLabel === "Meter" ? `${size}m` : size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Colors */}
              {availableColors.length > 0 && (
                <div className="space-y-2 sm:space-y-3">
                  <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                    Colors{" "}
                    {selectedSize &&
                      `for ${
                        stockTypeLabel === "Meter"
                          ? `${selectedSize}m`
                          : selectedSize
                      }`}
                  </h3>
                  <div className="flex flex-wrap gap-3 sm:gap-4">
                    {availableColors.map((color) => {
                      const colorData =
                        product.stockDetails[selectedSize]?.[color];
                      const stockLeft = parseInt(colorData?.quantity) || 0;
                      const colorName = colorData?.codename || color;

                      return (
                        <div
                          key={color}
                          className="flex flex-col items-center space-y-1"
                        >
                          <button
                            onClick={() => {
                              setSelectedColor(color);
                              setSelectedImageIndex(0);
                            }}
                            disabled={stockLeft === 0}
                            title={`${colorName} - ${stockLeft} available`}
                            className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full border-2 shadow-sm transition-all duration-300 flex items-center justify-center ${
                              selectedColor === color
                                ? "ring-2 ring-indigo-400 ring-offset-2 scale-110"
                                : stockLeft === 0
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:scale-105 border-gray-300"
                            }`}
                            style={{ backgroundColor: color.toLowerCase() }}
                          ></button>
                          <span className="text-[10px] sm:text-xs font-medium text-gray-700 text-center max-w-[60px] truncate">
                            {colorName}
                          </span>
                          <span
                            className={`text-[10px] sm:text-xs font-semibold ${
                              stockLeft > 10
                                ? "text-green-600"
                                : stockLeft > 0
                                ? "text-orange-500"
                                : "text-red-600"
                            }`}
                          >
                            {stockLeft > 0
                              ? `${stockLeft} left`
                              : "Out of stock"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + Buttons */}
              {stockQuantity > 0 && (
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                      Quantity
                    </h3>
                    <span className="text-sm text-gray-500">
                      {stockQuantity} available
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white w-fit">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-8 sm:w-10 h-8 sm:h-10 flex items-center justify-center hover:bg-gray-100 text-gray-600 text-lg"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={stockQuantity}
                        value={quantity}
                        onChange={handleQuantityChange}
                        className="w-12 sm:w-14 text-center border-x border-gray-300 py-1 sm:py-2 text-sm sm:text-lg font-semibold focus:outline-none"
                      />
                      <button
                        onClick={() =>
                          setQuantity((q) =>
                            Math.min(stockQuantity, q + 1)
                          )
                        }
                        className="w-8 sm:w-10 h-8 sm:h-10 flex items-center justify-center hover:bg-gray-100 text-gray-600 text-lg"
                      >
                        +
                      </button>
                    </div>

                    <AddToCartButton
                      product={product}
                      selectedSize={selectedSize}
                      selectedColor={selectedColor}
                      quantity={quantity}
                    />
                  </div>
                </div>
              )}

              {stockQuantity === 0 && selectedSize && selectedColor && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                  <p className="text-red-800 font-semibold">
                    This item is currently out of stock
                  </p>
                  <p className="text-red-600 text-sm mt-1">
                    Please check back later or choose a different color/size
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Details & Instruction Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="bg-white p-4 sm:p-6 border border-gray-200 overflow-hidden">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
              Product Details
            </h3>
            <div className="space-y-3 sm:space-y-4">
              <DetailRow label="Product ID" value={product.id} />
              <DetailRow label="Collection" value={product.collection} />
              <DetailRow label="Stock Type" value={stockTypeLabel} />
              <DetailRow
                label="Available Sizes"
                value={availableSizes.join(", ")}
              />
              <DetailRow
                label="Available Colors"
                value={allColors.join(", ")}
              />
              <DetailRow label="Stock Status" value={product.stock} />
              {product.sareeType && (
                <DetailRow label="Saree Type" value={product.sareeType} />
              )}
              {product.sleeveType && (
                <DetailRow label="Sleeve Type" value={product.sleeveType} />
              )}
              {product.age && (
                <DetailRow label="Age Range" value={product.age} />
              )}
            </div>
          </div>

          {instruction && (
            <div className="bg-white p-4 sm:p-6 border border-gray-200 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-4">
                <span className="text-xs sm:text-sm font-medium text-gray-700">
                  INSTRUCTION ID:
                </span>
                <span className="font-semibold text-gray-900 bg-gray-50 px-1.5 sm:px-2 py-0.5 text-xs sm:text-sm">
                  {instruction.id}
                </span>
              </div>

              <h4 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">
                {instruction.heading}
              </h4>

              {instruction.subheadings && instruction.subheadings.length > 0 ? (
                <div className="space-y-2 sm:space-y-3">
                  {instruction.subheadings.map((sub, idx) => (
                    <div key={idx} className="flex text-xs sm:text-sm">
                      <div className="font-semibold text-gray-700 min-w-[120px]">
                        {sub.subheading.toUpperCase()}:
                      </div>
                      <div className="text-gray-700 ml-2 flex-1">
                        {sub.description || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4 italic text-xs sm:text-sm">
                  No sub-instructions available.
                </p>
              )}
            </div>
          )}
        </div>

        <RelatedProducts currentProduct={product} />
      </div>
    </div>
  );
};

export default ProductDetails;

const DetailRow = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-1.5 sm:py-2 border-b border-gray-100 last:border-b-0 text-xs sm:text-sm">
    <span className="text-gray-600 font-medium">{label}</span>
    <span className="text-gray-900 font-semibold text-right">
      {value || "—"}
    </span>
  </div>
);
