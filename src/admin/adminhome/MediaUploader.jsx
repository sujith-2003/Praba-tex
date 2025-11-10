import React, { useState, useEffect } from "react";

const MediaUploader = () => {
  const [mediaList, setMediaList] = useState([]);
  const [formData, setFormData] = useState({
    type: "YouTube",
    url: "",
    isLive: false,
  });
  const [editId, setEditId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("mediaLinks");
    if (stored) setMediaList(JSON.parse(stored));
  }, []);

  // Convert YouTube/Reel URL to embeddable format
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

  // Handle add or edit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.url.trim()) return alert("Please enter a valid URL!");

    const updated = editId
      ? mediaList.map((m) => (m.id === editId ? { ...formData, id: editId } : m))
      : [...mediaList, { ...formData, id: Date.now() }];

    setMediaList(updated);
    setFormData({ type: "YouTube", url: "", isLive: false });
    setEditId(null);
    setHasUnsavedChanges(true);
    setSaveStatus("⚠️ Unsaved changes - Click 'Save Changes' to save");
  };

  // Edit entry
  const handleEdit = (id) => {
    const selected = mediaList.find((m) => m.id === id);
    if (selected) {
      setFormData(selected);
      setEditId(id);
    }
  };

  // Delete entry
  const handleDelete = (id) => {
    if (window.confirm("Delete this video link?")) {
      setMediaList(mediaList.filter((m) => m.id !== id));
      setHasUnsavedChanges(true);
      setSaveStatus("⚠️ Unsaved changes - Click 'Save Changes' to save");
    }
  };

  // Save changes to localStorage
  const handleSaveChanges = () => {
    localStorage.setItem("mediaLinks", JSON.stringify(mediaList));
    setHasUnsavedChanges(false);
    setSaveStatus("✅ Changes saved successfully!");
    setTimeout(() => setSaveStatus(""), 3000);
  };

  // Reset form
  const handleCancelEdit = () => {
    setFormData({ type: "YouTube", url: "", isLive: false });
    setEditId(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-6">
        {/* Header with Save Button */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <h1 className="text-2xl font-bold text-indigo-600 text-center sm:text-left">
            🎬 Media Admin Panel
          </h1>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {saveStatus && (
              <span className={`text-sm font-medium ${
                saveStatus.includes("✅") ? "text-green-600" : "text-yellow-600"
              }`}>
                {saveStatus}
              </span>
            )}
            <button
              onClick={handleSaveChanges}
              disabled={!hasUnsavedChanges}
              className={`px-4 py-2 rounded font-medium transition ${
                hasUnsavedChanges
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              💾 Save Changes
            </button>
          </div>
        </div>

        {/* Form Section */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-center gap-4 mb-8 p-4 bg-gray-50 rounded-lg"
        >
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="border border-gray-300 p-2 rounded w-full sm:w-1/4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option>YouTube</option>
            <option>YouTube Shorts</option>
            <option>Instagram Reels</option>
          </select>

          <input
            type="text"
            placeholder="Enter video/reel URL"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            className="border border-gray-300 p-2 rounded w-full sm:w-1/2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={formData.isLive}
              onChange={(e) =>
                setFormData({ ...formData, isLive: e.target.checked })
              }
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            Live Stream
          </label>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition flex-1"
            >
              {editId ? "📝 Update" : "➕ Add"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Media List Section */}
        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Media Links ({mediaList.length})
          </h2>

          {mediaList.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-lg mb-2">No media links added yet</p>
              <p className="text-gray-400 text-sm">
                Add your first media link using the form above
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {mediaList.map((item) => (
                <div
                  key={item.id}
                  className="relative border border-gray-200 rounded-lg overflow-hidden shadow hover:shadow-md transition-shadow"
                >
                  <iframe
                    src={getEmbedUrl(item.url)}
                    title={item.type}
                    className="w-full aspect-video"
                    allow="autoplay; encrypted-media"
                    frameBorder="0"
                  ></iframe>

                  <div className="p-3 bg-white">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-indigo-600 text-sm">
                        {item.type}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          item.isLive
                            ? "bg-green-100 text-green-600 border border-green-200"
                            : "bg-gray-100 text-gray-500 border border-gray-200"
                        }`}
                      >
                        {item.isLive ? "🔴 Live" : "📹 Recorded"}
                      </span>
                    </div>
                    
                    <div className="flex justify-between gap-2">
                      <button
                        onClick={() => handleEdit(item.id)}
                        className="flex-1 bg-blue-50 text-blue-600 text-sm py-1.5 rounded hover:bg-blue-100 transition text-center"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="flex-1 bg-red-50 text-red-600 text-sm py-1.5 rounded hover:bg-red-100 transition text-center"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-800 mb-2">💡 Instructions</h3>
          <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
            <li>Add YouTube videos, Shorts, or Instagram Reels</li>
            <li>Mark as "Live" for live streaming content</li>
            <li>Click "Save Changes" to persist your changes</li>
            <li>Edit or delete existing media links as needed</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MediaUploader;