import React, { useEffect, useState } from "react";
import { MdDelete } from "react-icons/md";
import { collections } from "../../constants/db";
import AddCustomCollection from "../adminminions/AddCustomCollection";

const AdminCollections = () => {
  const [controlData, setControlData] = useState({});
  const [isModified, setIsModified] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [dragOver, setDragOver] = useState(null);

  // Normalize key name
  const normalize = (str) => str.trim().replace(/\s+/g, "_");

  // 🟢 Load or initialize on mount (with cleanup fix)
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("globalControls")) || {};
    const initialized = { ...stored };

    // Step 1: Initialize all default collections
    collections.forEach((col) => {
      const path = `Collections.${normalize(col)}`;
      const existing = initialized[path];

      if (!existing) {
        // New entries enabled by default
        initialized[path] = { enabled: true, image: "" };
      } else {
        // Convert old structures or clean unnecessary keys
        if (typeof existing === "boolean") {
          initialized[path] = { enabled: existing, image: "" };
        } else if (existing && typeof existing === "object") {
          const { disabled, enabled = true, image = "" } = existing;
          initialized[path] = { enabled, image }; // remove "disabled"
        } else {
          initialized[path] = { enabled: true, image: "" };
        }
      }
    });

    // Step 2: Clean up all "Collections." entries including customs
    Object.keys(initialized).forEach((key) => {
      if (key.startsWith("Collections.")) {
        const entry = initialized[key];
        if (typeof entry === "boolean") {
          initialized[key] = { enabled: entry, image: "" };
        } else if (entry && typeof entry === "object") {
          const { disabled, enabled = true, image = "" } = entry;
          initialized[key] = { enabled, image };
        } else {
          initialized[key] = { enabled: true, image: "" };
        }
      }
    });

    localStorage.setItem("globalControls", JSON.stringify(initialized));
    setControlData(initialized);
  }, []);

  // Toggle enable/disable
  const toggleControl = (path) => {
    setControlData((prev) => {
      const updated = {
        ...prev,
        [path]: {
          ...prev[path],
          enabled: !prev[path].enabled,
        },
      };
      setIsModified(true);
      return updated;
    });
  };

  const isDisabled = (path) => !controlData[path]?.enabled;

  // Save handler
  const handleSaveChanges = () => {
    localStorage.setItem("globalControls", JSON.stringify(controlData));
    setIsModified(false);
    setSaveStatus("✅ Collections updated successfully!");
    setTimeout(() => setSaveStatus(""), 2500);
  };

  // Add custom collection
  const handleAddCustomCollection = (data) => {
    const collectionName = data.collection.trim();
    const path = `Collections.${normalize(collectionName)}`;

    setControlData((prev) => {
      const updated = {
        ...prev,
        [path]: { enabled: true, image: "" },
      };
      localStorage.setItem("globalControls", JSON.stringify(updated));
      setIsModified(true);
      return updated;
    });

    alert("✅ Custom collection added successfully!");
  };

  // Delete custom collection
  const handleDeleteCustomCollection = (path) => {
    if (window.confirm("Are you sure you want to delete this custom collection?")) {
      setControlData((prev) => {
        const updated = { ...prev };
        delete updated[path];
        localStorage.setItem("globalControls", JSON.stringify(updated));
        setIsModified(true);
        return updated;
      });
    }
  };

  // Drag handlers
  const handleDragOver = (e, path) => {
    e.preventDefault();
    setDragOver(path);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(null);
  };
  const handleDrop = (e, path) => {
    e.preventDefault();
    setDragOver(null);

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      alert("❌ Please drop an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target.result;
      setControlData((prev) => {
        const updated = {
          ...prev,
          [path]: { ...prev[path], image: imageData },
        };
        setIsModified(true);
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  // Remove image
  const handleRemoveImage = (path) => {
    setControlData((prev) => {
      const updated = {
        ...prev,
        [path]: { ...prev[path], image: "" },
      };
      setIsModified(true);
      return updated;
    });
  };

  // File input change
  const handleFileInputChange = (e, path) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setControlData((prev) => {
          const updated = {
            ...prev,
            [path]: { ...prev[path], image: event.target.result },
          };
          setIsModified(true);
          return updated;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Get all collections
  const getAllCollections = () => {
    const allCollections = [];

    Object.keys(controlData).forEach((key) => {
      if (key.startsWith("Collections.")) {
        const collectionName = key.replace("Collections.", "").replace(/_/g, " ");
        allCollections.push({
          name: collectionName,
          path: key,
          isDefault: collections.includes(collectionName),
          image: controlData[key]?.image || "",
          enabled: controlData[key]?.enabled !== false,
        });
      }
    });

    return allCollections;
  };

  const allCollections = getAllCollections();
  const defaultCollections = allCollections.filter((col) => col.isDefault);
  const customCollections = allCollections.filter((col) => !col.isDefault);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Global Collection Controls
          </h1>
          <p className="text-sm text-gray-500">
            Enable or disable product collections globally
          </p>
        </div>
        <div className="flex gap-3 mt-3 sm:mt-0">
          {isModified && (
            <button
              onClick={handleSaveChanges}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>

      {/* Save status */}
      {saveStatus && (
        <div className="text-center text-sm py-2 bg-green-50 text-green-700 border-b border-green-200">
          {saveStatus}
        </div>
      )}

      {/* Add Custom Collection */}
      <div className="py-6 px-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          ➕ Add Custom Collection
        </h2>
        <AddCustomCollection onAdd={handleAddCustomCollection} />
      </div>

      {/* Collections */}
      <div className="flex-1 overflow-y-auto p-6 bg-white">
        <div className="border border-gray-200 rounded-xl shadow-sm">
          <div className="bg-indigo-100 rounded-t-xl px-4 py-3">
            <h2 className="font-bold text-lg text-gray-800">Collections</h2>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {defaultCollections.map((col, index) => (
              <div
                key={index}
                className={`flex flex-col gap-2 p-3 rounded-lg border transition-all duration-200 ${
                  isDisabled(col.path)
                    ? "bg-red-50 border-red-300"
                    : "bg-green-50 border-green-300"
                } ${dragOver === col.path ? "ring-2 ring-indigo-500 bg-indigo-50" : ""}`}
                onDragOver={(e) => handleDragOver(e, col.path)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.path)}
              >
                <div className="relative group">
                  {col.image ? (
                    <>
                      <img
                        src={col.image}
                        alt={col.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveImage(col.path)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <MdDelete size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm text-center p-2">
                      Drag & drop image here
                      <br />
                      <span className="text-xs">or click to select</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => handleFileInputChange(e, col.path)}
                  />
                </div>

                <label
                  className={`flex items-center gap-2 text-sm font-medium ${
                    isDisabled(col.path) ? "text-red-600" : "text-green-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!isDisabled(col.path)}
                    onChange={() => toggleControl(col.path)}
                    className="rounded border-gray-300"
                  />
                  {col.name}
                </label>
              </div>
            ))}

            {/* Custom Collections */}
            {customCollections.map((col, index) => (
              <div
                key={`custom-${index}`}
                className={`flex flex-col gap-2 p-3 rounded-lg border transition-all duration-200 ${
                  isDisabled(col.path)
                    ? "bg-red-50 border-red-300"
                    : "bg-yellow-50 border-yellow-300"
                } ${dragOver === col.path ? "ring-2 ring-indigo-500 bg-indigo-50" : ""}`}
                onDragOver={(e) => handleDragOver(e, col.path)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.path)}
              >
                <div className="relative group">
                  {col.image ? (
                    <>
                      <img
                        src={col.image}
                        alt={col.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveImage(col.path)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <MdDelete size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm text-center p-2">
                      Drag & drop image here
                      <br />
                      <span className="text-xs">or click to select</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => handleFileInputChange(e, col.path)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label
                    className={`flex items-center gap-2 text-sm font-medium flex-1 ${
                      isDisabled(col.path) ? "text-red-600" : "text-yellow-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!isDisabled(col.path)}
                      onChange={() => toggleControl(col.path)}
                      className="rounded border-gray-300"
                    />
                    {col.name}
                  </label>

                  <button
                    onClick={() => handleDeleteCustomCollection(col.path)}
                    className="text-red-500 hover:text-red-700 text-sm ml-2"
                    title="Delete this custom collection"
                  >
                    <MdDelete size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCollections;