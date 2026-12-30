import React, { useEffect, useState } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiBookmark,
  FiX,
  FiCheck,
} from "react-icons/fi";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const TAGLINES_API_URL = `${API_BASE_URL}/api/taglines`;
import "./TagLineManagement.css";

const TagLineManagement = () => {
  const [tagLines, setTagLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTagLines = async () => {
    try {
      setLoading(true);
      const res = await fetch(TAGLINES_API_URL);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setTagLines(json.data);
      } else {
        setTagLines([]);
      }
    } catch (err) {
      console.error("Failed to fetch tag lines:", err);
      setError("Failed to load tag lines from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTagLines();
  }, []);

  const resetForm = () => {
    setText("");
    setLink("");
    setIsActive(true);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!text.trim()) {
      setError("Please enter tag line text.");
      return;
    }

    try {
      setSubmitting(true);
      const url = editingId ? `${TAGLINES_API_URL}/${editingId}` : TAGLINES_API_URL;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          link: link.trim(),
          isActive,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.message || "Failed to save tag line.");
        return;
      }

      setSuccess(editingId ? "Tag line updated!" : "Tag line added!");
      resetForm();
      await fetchTagLines();
    } catch (err) {
      console.error("Error saving tag line:", err);
      setError("Network error while saving tag line.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id || item.id);
    setText(item.text || "");
    setLink(item.link || "");
    setIsActive(item.isActive !== false);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${TAGLINES_API_URL}/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Failed to delete tag line.");
        return;
      }
      if (editingId === id) resetForm();
      setSuccess("Tag line deleted.");
      await fetchTagLines();
    } catch (err) {
      console.error("Error deleting tag line:", err);
      setError("Failed to delete tag line.");
    }
  };

  const handleToggleActive = async (item) => {
    try {
      const res = await fetch(`${TAGLINES_API_URL}/${item._id || item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        await fetchTagLines();
      }
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  return (
    <section className="TagLineMgmt">
      <header className="TagLineMgmt-header">
        <h1>Tag Line Management</h1>
        <p>
          Manage scrolling tag lines displayed across website pages (Shop page displays Offers/Coupons).
        </p>
      </header>

      {error && (
        <div className="TagLineMgmt-alert TagLineMgmt-alert--error" role="alert">
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="TagLineMgmt-alert TagLineMgmt-alert--success" role="status">
          <FiCheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="TagLineMgmt-grid">
        {/* Form Card */}
        <form className="TagLineMgmt-card" onSubmit={handleSubmit}>
          <div className="TagLineMgmt-cardHead">
            <div className="TagLineMgmt-iconBox">
              <FiBookmark size={18} />
            </div>
            <h2>{editingId ? "Edit Tag Line" : "Add Tag Line"}</h2>
          </div>

          <div className="TagLineMgmt-field">
            <label htmlFor="TagLine-text">Tag Line Text *</label>
            <textarea
              id="TagLine-text"
              rows={3}
              placeholder="e.g. Handcrafted Indian Heritage Art & Authentic Folk Creations"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>

          <div className="TagLineMgmt-field">
            <label htmlFor="TagLine-link">Optional Link (e.g. /shop)</label>
            <input
              id="TagLine-link"
              type="text"
              placeholder="/shop or /training-and-course"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </div>

          <label className="TagLineMgmt-checkbox">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Active (Show on website)</span>
          </label>

          <div className="TagLineMgmt-formActions">
            <button type="submit" className="TagLineMgmt-saveBtn" disabled={submitting}>
              {submitting ? (
                <>
                  <FiLoader size={16} className="TagLineMgmt-spin" /> Saving...
                </>
              ) : editingId ? (
                <>
                  <FiCheck size={16} /> Update Tag Line
                </>
              ) : (
                <>
                  <FiPlus size={16} /> Add Tag Line
                </>
              )}
            </button>
            {editingId && (
              <button type="button" className="TagLineMgmt-cancelBtn" onClick={resetForm}>
                <FiX size={15} /> Cancel
              </button>
            )}
          </div>
        </form>

        {/* Table Card */}
        <div className="TagLineMgmt-card">
          <div className="TagLineMgmt-cardHead">
            <h2>Saved Tag Lines ({tagLines.length})</h2>
          </div>

          {loading ? (
            <div className="TagLineMgmt-empty">Loading tag lines...</div>
          ) : tagLines.length === 0 ? (
            <div className="TagLineMgmt-empty">No tag lines added yet.</div>
          ) : (
            <div className="TagLineMgmt-tableWrap">
              <table className="TagLineMgmt-table">
                <thead>
                  <tr>
                    <th>Tag Line Text</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tagLines.map((item) => {
                    const id = item._id || item.id;
                    return (
                      <tr key={id}>
                        <td>
                          <strong>{item.text}</strong>
                          {item.link && <small className="TagLineMgmt-linkNote">{item.link}</small>}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item)}
                            className={`TagLineMgmt-statusBtn ${
                              item.isActive ? "TagLineMgmt-statusBtn--active" : ""
                            }`}
                          >
                            {item.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>
                        <td>
                          <div className="TagLineMgmt-actions">
                            <button
                              type="button"
                              className="TagLineMgmt-editBtn"
                              onClick={() => handleEdit(item)}
                              title="Edit"
                            >
                              <FiEdit2 size={14} />
                            </button>
                            <button
                              type="button"
                              className="TagLineMgmt-delBtn"
                              onClick={() => handleDelete(id)}
                              title="Delete"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TagLineManagement;
