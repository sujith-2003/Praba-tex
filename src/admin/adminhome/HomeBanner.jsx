// src/admin/AdminBanner.jsx
import React, { useState, useEffect } from "react";

const AdminBanner = () => {
  const [banners, setBanners] = useState([]); // { image: base64, link: "" }
  const [selectedFiles, setSelectedFiles] = useState([]);

  // ✅ Load banners from localStorage on page load
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("bannerData")) || [];
    setBanners(stored);
  }, []);

  // ✅ Handle file input
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
  };

  // ✅ Convert images to Base64 and store
  const handleUpload = () => {
    if (selectedFiles.length === 0) {
      alert("Please select at least one image!");
      return;
    }

    const readers = selectedFiles.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) =>
            resolve({ image: e.target.result, link: "" }); // default empty link
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((newBanners) => {
      const updated = [...banners, ...newBanners];
      setBanners(updated);
      localStorage.setItem("bannerData", JSON.stringify(updated));
      setSelectedFiles([]);
      alert("✅ Banners uploaded successfully!");
    });
  };

  // ✅ Handle link change
  const handleLinkChange = (index, value) => {
    const updated = [...banners];
    updated[index].link = value;
    setBanners(updated);
    localStorage.setItem("bannerData", JSON.stringify(updated));
  };

  // ✅ Delete banner
  const handleDelete = (index) => {
    const updated = banners.filter((_, i) => i !== index);
    setBanners(updated);
    localStorage.setItem("bannerData", JSON.stringify(updated));
  };

  // ========================================================
  // ✨ Uniform Admin Layout (Sticky Header + Content Section)
  // ========================================================
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Banner Manager</h1>
          <p className="text-sm text-gray-500">
            Upload, edit, or remove homepage banners.
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto bg-white shadow-lg rounded-2xl p-8 space-y-6">

          {/* File Input */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">
              Upload Multiple Images
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-md p-2"
            />
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition"
          >
            Upload & Save
          </button>

          {/* Preview Section */}
          {banners.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                Uploaded Banners
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {banners.map((banner, index) => (
                  <div
                    key={index}
                    className="relative border rounded-xl p-3 shadow-sm bg-gray-50 hover:shadow-md transition"
                  >
                    <img
                      src={banner.image}
                      alt={`Banner ${index}`}
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />

                    {/* URL Input Box */}
                    <input
                      type="text"
                      placeholder="Enter redirect URL (optional)"
                      value={banner.link}
                      onChange={(e) =>
                        handleLinkChange(index, e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md p-2 text-sm mb-2"
                    />

                    <button
                      onClick={() => handleDelete(index)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBanner;