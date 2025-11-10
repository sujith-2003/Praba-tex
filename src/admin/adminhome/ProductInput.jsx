import React, { useState, useEffect } from "react";
import PriceSection from "../adminminions/PriceSection";
import StockDetails from "../adminminions/StockDetails";

const ProductInput = ({ editMode = false, setActivePage }) => {
  const [formData, setFormData] = useState({
    id: "",
    collection: "",
    title: "",
    price: "",
    stock: "",
    instructionId: "",
    colors: "",
    age: "",
    size: "",
    description: "",
    colorImages: {},
    discount: "",
    sellingPrice: "",
    sareeType: "",
    sleeveType: "",
    stockDetails: {},
  });

  const [instructionList, setInstructionList] = useState([]);
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [availableCollections, setAvailableCollections] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // 🔹 Load Instructions
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("adminInstructions")) || [];
    setInstructionList(stored);
  }, []);

  // 🔹 Load Available Collections from globalControls (robust for new & legacy formats)
  useEffect(() => {
    const normalizeName = (raw) =>
      raw.replace(/^Collections\./, "").replace(/_/g, " ").trim();

    const loadCollections = () => {
      const globalControls =
        JSON.parse(localStorage.getItem("globalControls")) || {};
      const enabledSet = new Set();

      Object.keys(globalControls).forEach((key) => {
        if (!key.startsWith("Collections.")) return;

        const collectionData = globalControls[key];
        let isEnabled = false;

        // Legacy boolean format (older app): false = enabled, true = disabled
        if (typeof collectionData === "boolean") {
          isEnabled = !collectionData;
        } else if (
          collectionData &&
          typeof collectionData === "object" &&
          !Array.isArray(collectionData)
        ) {
          // New format: { enabled: true/false, image: "" }
          // Consider enabled unless explicitly false
          isEnabled = collectionData.enabled !== false;
        } else {
          // Fallback: assume enabled
          isEnabled = true;
        }

        if (isEnabled) {
          const collectionName = normalizeName(key);
          if (collectionName) enabledSet.add(collectionName);
        }
      });

      // Convert to array, sort for consistent UI
      const enabledCollections = Array.from(enabledSet).sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: "base" })
      );
      setAvailableCollections(enabledCollections);
    };

    // initial load
    loadCollections();

    // respond to storage events from other tabs
    const onStorage = (e) => {
      if (e.key === "globalControls") loadCollections();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // 🔹 Edit Mode - Load existing product
  useEffect(() => {
    if (editMode) {
      const allProducts = JSON.parse(localStorage.getItem("textileData")) || [];
      const lastEditedId = localStorage.getItem("lastEditedProductId");
      const productToEdit = lastEditedId
        ? allProducts.find((p) => p.id === lastEditedId)
        : allProducts[0];

      if (productToEdit) {
        setFormData(productToEdit);
      } else {
        alert("⚠️ No products found to edit!");
        setActivePage("products");
      }
    }
  }, [editMode, setActivePage]);

  // 🔹 Instruction handler
  useEffect(() => {
    if (formData.instructionId) {
      const found = instructionList.find((i) => i.id === formData.instructionId);
      setSelectedInstruction(found || null);
    } else {
      setSelectedInstruction(null);
    }
  }, [formData.instructionId, instructionList]);

  // 🔹 Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Generate Unique Product ID
  const generateProductId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PRD-${timestamp}-${random}`;
  };

  // 🔹 Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.collection) {
      alert("Please select a Collection.");
      return;
    }

    const existingData = JSON.parse(localStorage.getItem("textileData")) || [];
    const stockDetails = formData.stockDetails || {};

    const allSizes = Object.keys(stockDetails);
    const allColors = [
      ...new Set(allSizes.flatMap((sz) => Object.keys(stockDetails[sz] || {}))),
    ];

    const colorImages = {};
    allSizes.forEach((sz) => {
      Object.entries(stockDetails[sz] || {}).forEach(([clr, data]) => {
        if (!colorImages[clr]) colorImages[clr] = [];
        colorImages[clr].push(...(data.images || []));
      });
    });

    const formattedProduct = {
      ...formData,
      colors: allColors.join(", "),
      size: allSizes.join(", "),
      colorImages,
      stockDetails,
      instructionId: formData.instructionId || "",
    };

    if (editMode) {
      const updated = existingData.map((item) =>
        item.id === formData.id ? formattedProduct : item
      );
      localStorage.setItem("textileData", JSON.stringify(updated));
      alert("✅ Product updated successfully!");
    } else {
      const newId = generateProductId();
      const newProduct = { ...formattedProduct, id: newId };
      const updatedData = [...existingData, newProduct];
      localStorage.setItem("textileData", JSON.stringify(updatedData));
      alert(`✅ Product added successfully!\nProduct ID: ${newProduct.id}`);
    }

    setActivePage("products");
  };

  const handleCancel = () => setActivePage("products");

  // Suggestions filtering
  const filteredCollections = availableCollections.filter((col) =>
    col.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // UX: when user picks a suggestion
  const pickSuggestion = (col) => {
    setFormData((prev) => ({ ...prev, collection: col }));
    setSearchQuery(col);
    setShowSuggestions(false);
  };

  // Dynamic Flags (keep your original logic)
  const isKids = formData.collection === "Kids & Pattu Pavadi Set";
  const isDhotiOrCombo =
    formData.collection === "Dhoti Set" || formData.collection === "Couple Combo";
  const isSaree = !isKids && !isDhotiOrCombo; // all others considered saree-type

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {editMode ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="text-sm text-gray-500">
            {editMode
              ? "Modify existing product details."
              : "Create a new product and upload details."}
          </p>
        </div>
        <button
          onClick={handleCancel}
          className="mt-3 sm:mt-0 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
        >
          ← Back to Products
        </button>
      </div>

      {/* ===== FORM ===== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="bg-white shadow-md rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Collection */}
              <div className="relative">
                <label className="block font-medium mb-1">Collection</label>
                <input
                  type="text"
                  name="collection"
                  value={formData.collection}
                  onChange={(e) => {
                    handleChange(e);
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  className="w-full border rounded-lg p-2"
                  placeholder="Search collection..."
                  required
                  disabled={editMode}
                  autoComplete="off"
                />

                {/* Suggestions dropdown */}
                {!editMode && showSuggestions && filteredCollections.length > 0 && (
                  <ul className="absolute z-10 bg-white border rounded-lg w-full mt-1 shadow-lg max-h-48 overflow-y-auto">
                    {filteredCollections.map((col, index) => (
                      <li
                        key={index}
                        onMouseDown={(ev) => {
                          // onMouseDown to prevent blur before click
                          ev.preventDefault();
                          pickSuggestion(col);
                        }}
                        className="p-2 cursor-pointer hover:bg-indigo-100"
                      >
                        {col}
                      </li>
                    ))}
                  </ul>
                )}

                {availableCollections.length === 0 && (
                  <p className="text-sm text-red-500 mt-1">
                    No collections available. Please enable collections in Admin
                    Control.
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block font-medium mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                  placeholder="Full product name"
                  required
                />
              </div>

              {/* Stock */}
              <div>
                <label className="block font-medium mb-1">Stock Status</label>
                <select
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                  required
                >
                  <option value="">Select</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              {/* Instruction */}
              <div>
                <label className="block font-medium mb-1">Select Instruction</label>
                <select
                  name="instructionId"
                  value={formData.instructionId || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, instructionId: e.target.value }))
                  }
                  className="w-full border rounded-lg p-2"
                >
                  <option value="">Select Instruction ID</option>
                  {instructionList.map((ins) => (
                    <option key={ins.id} value={ins.id}>
                      {ins.id} - {ins.heading || "Untitled"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price Section */}
            <PriceSection formData={formData} setFormData={setFormData} />

            {/* Stock Details */}
            {formData.stock === "In Stock" && (
              <StockDetails
                formData={formData}
                setFormData={setFormData}
                showAge={isKids}
                showSizes={isDhotiOrCombo}
                showSareeMeters={isSaree}
              />
            )}

            {/* Description */}
            <div>
              <label className="block font-medium mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border rounded-lg p-2"
                rows="4"
                placeholder="Write a short description..."
              ></textarea>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition duration-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-300"
              >
                {editMode ? "Update Product" : "Add Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductInput;