import React, { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";

const InstructionInput = () => {
  const [instructions, setInstructions] = useState([]);
  const [savedInstructions, setSavedInstructions] = useState([]);

  // 🔹 Load saved data from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("adminInstructions")) || [];
    setSavedInstructions(saved);
  }, []);

  const generateSKU = () => `CC-${Math.floor(100000 + Math.random() * 900000)}`;

  // 🔹 Add a new heading (instruction block)
  const addHeading = () => {
    setInstructions([
      ...instructions,
      { id: generateSKU(), heading: "", subheadings: [] },
    ]);
  };

  // 🔹 Remove heading block
  const removeHeading = (id) =>
    setInstructions(instructions.filter((h) => h.id !== id));

  // 🔹 Handle heading title change
  const handleHeadingChange = (id, value) =>
    setInstructions((prev) =>
      prev.map((h) => (h.id === id ? { ...h, heading: value } : h))
    );

  // 🔹 Add a subheading (without ID)
  const addSubheading = (headingId) => {
    setInstructions((prev) =>
      prev.map((h) =>
        h.id === headingId
          ? {
              ...h,
              subheadings: [
                ...h.subheadings,
                { subheading: "", description: "" },
              ],
            }
          : h
      )
    );
  };

  // 🔹 Remove subheading
  const removeSubheading = (headingId, index) => {
    setInstructions((prev) =>
      prev.map((h) =>
        h.id === headingId
          ? {
              ...h,
              subheadings: h.subheadings.filter((_, i) => i !== index),
            }
          : h
      )
    );
  };

  // 🔹 Handle subheading or description change
  const handleSubChange = (headingId, index, field, value) => {
    setInstructions((prev) =>
      prev.map((h) =>
        h.id === headingId
          ? {
              ...h,
              subheadings: h.subheadings.map((s, i) =>
                i === index ? { ...s, [field]: value } : s
              ),
            }
          : h
      )
    );
  };

  // 🔹 Save Instructions (add or update without duplication)
  const handleSave = () => {
    if (instructions.length === 0) {
      alert("Please add at least one heading before saving.");
      return;
    }

    const updatedInstructions = [...savedInstructions];

    instructions.forEach((item) => {
      const existingIndex = updatedInstructions.findIndex(
        (h) => h.id === item.id
      );

      if (existingIndex !== -1) {
        updatedInstructions[existingIndex] = item; // update
      } else {
        updatedInstructions.push(item); // add new
      }
    });

    localStorage.setItem(
      "adminInstructions",
      JSON.stringify(updatedInstructions)
    );
    setSavedInstructions(updatedInstructions);

    alert("✅ Instructions saved successfully!");
    setInstructions([]); // Reset form
  };

  // 🔹 Delete Saved Instruction
  const handleDeleteSaved = (id) => {
    if (!window.confirm("Are you sure you want to delete this instruction?"))
      return;

    const updated = savedInstructions.filter((h) => h.id !== id);
    setSavedInstructions(updated);
    localStorage.setItem("adminInstructions", JSON.stringify(updated));
  };

  // ==========================================
  // ✨ UI Section
  // ==========================================
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Instruction Management
          </h1>
          <p className="text-sm text-gray-500">
            Add, edit, and manage washing or care instructions here.
          </p>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto bg-white shadow-lg rounded-2xl p-8 space-y-6">
          {/* Add Heading Section */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Headings</h2>
            <button
              type="button"
              onClick={addHeading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              + Add Heading
            </button>
          </div>

          {/* Instruction Builder */}
          {instructions.map((heading, hIndex) => (
            <div
              key={heading.id}
              className="border rounded-xl p-4 mb-6 shadow-sm bg-gray-50"
            >
              <div className="flex items-center gap-3 mb-3">
                <input
                  type="text"
                  value={heading.heading}
                  onChange={(e) =>
                    handleHeadingChange(heading.id, e.target.value)
                  }
                  placeholder={`Heading ${hIndex + 1}`}
                  className="flex-1 border rounded-lg p-2 focus:ring-2 focus:ring-indigo-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeHeading(heading.id)}
                  className="bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Remove
                </button>
              </div>

              <div className="pl-4 border-l-4 border-indigo-300 mt-3">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-md font-semibold text-gray-700">
                    Subheadings
                  </h3>
                  <button
                    type="button"
                    onClick={() => addSubheading(heading.id)}
                    className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700 transition"
                  >
                    + Add Subheading
                  </button>
                </div>

                {heading.subheadings.length > 0 ? (
                  heading.subheadings.map((sub, sIndex) => (
                    <div
                      key={sIndex}
                      className="bg-white border rounded-lg p-3 mb-3 shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <input
                          type="text"
                          value={sub.subheading}
                          onChange={(e) =>
                            handleSubChange(
                              heading.id,
                              sIndex,
                              "subheading",
                              e.target.value
                            )
                          }
                          placeholder={`Subheading ${sIndex + 1}`}
                          className="flex-1 border rounded-lg p-2 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeSubheading(heading.id, sIndex)}
                          className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>

                      <textarea
                        value={sub.description}
                        onChange={(e) =>
                          handleSubChange(
                            heading.id,
                            sIndex,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="Enter description..."
                        rows="3"
                        className="w-full border rounded-lg p-2 text-sm resize-none"
                      ></textarea>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm italic">
                    No subheadings added yet.
                  </p>
                )}
              </div>
            </div>
          ))}

          {/* Save Button */}
          {instructions.length > 0 && (
            <button
              onClick={handleSave}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Save All Instructions
            </button>
          )}

          {/* ===== Saved Instructions Table ===== */}
          <div className="mt-10">
            <h2 className="text-lg font-bold text-gray-800 mb-3">
              Saved Instructions
            </h2>

            <div className="overflow-x-auto border">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-indigo-100 text-gray-800">
                  <tr>
                    <th className="p-3 border">#</th>
                    <th className="p-3 border">Instruction ID</th>
                    <th className="p-3 border">Heading</th>
                    <th className="p-3 border">Subheadings Count</th>
                    <th className="p-3 border text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedInstructions.length > 0 ? (
                    savedInstructions.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-50 transition duration-150"
                      >
                        <td className="p-3 border">{index + 1}</td>
                        <td className="p-3 border font-semibold text-gray-800">
                          {item.id}
                        </td>
                        <td className="p-3 border">{item.heading || "—"}</td>
                        <td className="p-3 border text-center">
                          {item.subheadings.length}
                        </td>
                        <td className="p-3 border text-center space-x-2">
                          <button
                            onClick={() => setInstructions([item])}
                            className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded-md text-xs hover:bg-blue-700"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteSaved(item.id)}
                            className="inline-flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded-md text-xs hover:bg-red-600"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center text-gray-500 p-8 italic"
                      >
                        No saved instructions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructionInput;