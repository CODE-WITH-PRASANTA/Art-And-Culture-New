import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiTag,
  FiEdit2,
  FiTrash2,
  FiX,
  FiCheck,
  FiSearch,
  FiFolder,
  FiLayers,
  FiAlertCircle,
  FiLoader,
  FiChevronDown,
} from "react-icons/fi";

import "./ArtSubCatagory.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const CATEGORIES_API_URL = `${API_BASE_URL}/api/categories`;
const SUBCATEGORIES_API_URL = `${API_BASE_URL}/api/subcategories`;

const ArtSubCatagory = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [selectedCategory, setSelectedCategory] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Active");
  const [editingId, setEditingId] = useState(null);

  // Filter / Search states
  const [filterCategory, setFilterCategory] = useState("All Categories");
  const [searchTerm, setSearchTerm] = useState("");

  // Feedback messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  /* =====================================
     FETCH CATEGORIES & SUBCATEGORIES
  ====================================== */
  const fetchData = async () => {
    try {
      setLoading(true);
      const [catsRes, subCatsRes] = await Promise.all([
        fetch(CATEGORIES_API_URL),
        fetch(SUBCATEGORIES_API_URL),
      ]);

      const [catsData, subCatsData] = await Promise.all([
        catsRes.json(),
        subCatsRes.json(),
      ]);

      if (catsData.success && Array.isArray(catsData.data)) {
        setCategories(catsData.data);
      }
      if (subCatsData.success && Array.isArray(subCatsData.data)) {
        setSubcategories(subCatsData.data);
      }
    } catch (err) {
      console.error("Failed to load subcategories:", err);
      setError("Could not connect to backend server. Please verify it is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* =====================================
     HANDLE FORM SUBMIT (CREATE / UPDATE)
  ====================================== */
  const handleSubmit = async (event) => {
    event.preventDefault();
    resetMessages();

    const trimmedName = subCategoryName.trim();

    if (!selectedCategory) {
      setError("Please select a parent category.");
      return;
    }

    if (!trimmedName) {
      setError("Please enter a subcategory name.");
      return;
    }

    // Client-side duplicate check under the same parent category
    const isDuplicate = subcategories.some((sub) => {
      const subId = sub._id || sub.id;
      const subCatId = sub.category?._id || sub.category;
      return (
        String(subCatId) === String(selectedCategory) &&
        sub.name.trim().toLowerCase() === trimmedName.toLowerCase() &&
        subId !== editingId
      );
    });

    if (isDuplicate) {
      const catObj = categories.find((c) => (c._id || c.id) === selectedCategory);
      const catName = catObj?.name || "the selected category";
      setError(
        `Subcategory '${trimmedName}' already exists under '${catName}'. Duplicate subcategories are not allowed under the same category.`
      );
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: trimmedName,
        category: selectedCategory,
        description: description.trim(),
        status,
      };

      if (editingId !== null) {
        // UPDATE IN DATABASE
        const res = await fetch(`${SUBCATEGORIES_API_URL}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          setError(data.message || "Failed to update subcategory in database.");
          return;
        }

        setSubcategories((prev) =>
          prev.map((sub) => {
            const subId = sub._id || sub.id;
            return subId === editingId ? data.data : sub;
          })
        );

        setSuccess(`Subcategory '${trimmedName}' updated successfully.`);
        handleCancelEdit();
      } else {
        // CREATE IN DATABASE
        const res = await fetch(SUBCATEGORIES_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          setError(data.message || "Failed to create subcategory in database.");
          return;
        }

        setSubcategories((prev) => [data.data, ...prev]);
        setSuccess(`Subcategory '${trimmedName}' created and saved successfully.`);
        setSubCategoryName("");
        setDescription("");
      }
    } catch (err) {
      console.error("Error saving subcategory:", err);
      setError("An unexpected network error occurred while saving subcategory.");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================================
     EDIT & CANCEL EDIT
  ====================================== */
  const handleEdit = (sub) => {
    resetMessages();
    setEditingId(sub._id || sub.id);
    setSelectedCategory(sub.category?._id || sub.category || "");
    setSubCategoryName(sub.name || "");
    setDescription(sub.description || "");
    setStatus(sub.status || "Active");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setSubCategoryName("");
    setDescription("");
    setStatus("Active");
  };

  /* =====================================
     DELETE SUBCATEGORY
  ====================================== */
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    resetMessages();

    try {
      setSubmitting(true);
      const res = await fetch(`${SUBCATEGORIES_API_URL}/${deleteId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Failed to delete subcategory.");
        return;
      }

      setSubcategories((prev) =>
        prev.filter((sub) => (sub._id || sub.id) !== deleteId)
      );

      if (editingId === deleteId) {
        handleCancelEdit();
      }

      setSuccess("Subcategory deleted successfully.");
    } catch (err) {
      console.error("Error deleting subcategory:", err);
      setError("Failed to delete subcategory from server.");
    } finally {
      setDeleteId(null);
      setSubmitting(false);
    }
  };

  /* =====================================
     FILTERED SUBCATEGORIES FOR TABLE
  ====================================== */
  const filteredSubcategories = useMemo(() => {
    return subcategories.filter((sub) => {
      // Category filter
      const subCatId = sub.category?._id || sub.category;
      const subCatName = sub.category?.name || sub.categoryName || "";
      const matchesCategory =
        filterCategory === "All Categories" ||
        String(subCatId) === String(filterCategory) ||
        subCatName.toLowerCase() === filterCategory.toLowerCase();

      // Search query filter
      const matchesSearch =
        !searchTerm.trim() ||
        sub.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        subCatName.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (sub.description || "").toLowerCase().includes(searchTerm.trim().toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [subcategories, filterCategory, searchTerm]);

  const deletingItem = subcategories.find(
    (sub) => (sub._id || sub.id) === deleteId
  );

  return (
    <section className="ArtSubCatagory">
      {/* =====================================
          PAGE HEADER
      ====================================== */}
      <header className="ArtSubCatagory-header">
        <div className="ArtSubCatagory-header__content">
          <span className="ArtSubCatagory-header__eyebrow">
            ART & CULTURE / COLLECTIONS
          </span>
          <h1>Subcategory Management</h1>
          <p>
            Create and organize specific subcategories under each main artwork
            category with built-in duplicate validation.
          </p>
        </div>
      </header>

      {/* =====================================
          MAIN LAYOUT
      ====================================== */}
      <div className="ArtSubCatagory-layout">
        {/* ===================================
            LEFT PANEL: FORM
        ==================================== */}
        <aside className="ArtSubCatagory-form-panel">
          <div className="ArtSubCatagory-panel-heading">
            <div className="ArtSubCatagory-panel-heading__icon">
              {editingId !== null ? <FiEdit2 size={19} /> : <FiPlus size={21} />}
            </div>
            <div>
              <span className="ArtSubCatagory-panel-heading__eyebrow">
                SUBCATEGORY DETAILS
              </span>
              <h2>
                {editingId !== null ? "Edit Subcategory" : "Add Subcategory"}
              </h2>
            </div>
          </div>

          <p className="ArtSubCatagory-form-description">
            {editingId !== null
              ? "Update subcategory information and category assignment in the database."
              : "Select a parent category and define a new subcategory. Duplicates under the same category are automatically prevented."}
          </p>

          <form className="ArtSubCatagory-form" onSubmit={handleSubmit} noValidate>
            {/* 1. Parent Category Dropdown */}
            <div className="ArtSubCatagory-form__field">
              <label htmlFor="ArtSubCatagory-parent">
                Parent Category <span>*</span>
              </label>
              <div
                className={`ArtSubCatagory-form__select-wrap ${
                  error && !selectedCategory
                    ? "ArtSubCatagory-form__input-wrap--error"
                    : ""
                }`}
              >
                <FiFolder size={17} />
                <select
                  id="ArtSubCatagory-parent"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    resetMessages();
                  }}
                  required
                >
                  <option value="" disabled>
                    -- Select Parent Category --
                  </option>
                  {categories.map((cat) => {
                    const cId = cat._id || cat.id;
                    return (
                      <option key={cId} value={cId}>
                        {cat.name}
                      </option>
                    );
                  })}
                </select>
                <FiChevronDown className="ArtSubCatagory-select-arrow" size={16} />
              </div>
            </div>

            {/* 2. Subcategory Name */}
            <div className="ArtSubCatagory-form__field">
              <label htmlFor="ArtSubCatagory-name">
                Subcategory Name <span>*</span>
              </label>
              <div
                className={`ArtSubCatagory-form__input-wrap ${
                  error && !subCategoryName.trim()
                    ? "ArtSubCatagory-form__input-wrap--error"
                    : ""
                }`}
              >
                <FiLayers size={17} />
                <input
                  id="ArtSubCatagory-name"
                  type="text"
                  placeholder="e.g. Oil on Canvas, Terracotta, Pattachitra"
                  value={subCategoryName}
                  onChange={(e) => {
                    setSubCategoryName(e.target.value);
                    resetMessages();
                  }}
                  maxLength={80}
                  autoComplete="off"
                  required
                />
                {subCategoryName && (
                  <button
                    type="button"
                    className="ArtSubCatagory-form__clear"
                    onClick={() => setSubCategoryName("")}
                    aria-label="Clear subcategory name"
                  >
                    <FiX size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* 3. Description */}
            <div className="ArtSubCatagory-form__field">
              <label htmlFor="ArtSubCatagory-description">Description (Optional)</label>
              <div className="ArtSubCatagory-form__textarea-wrap">
                <textarea
                  id="ArtSubCatagory-description"
                  placeholder="Brief description of artworks belonging to this subcategory..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={300}
                />
              </div>
            </div>

            {/* 4. Status */}
            <div className="ArtSubCatagory-form__field">
              <label htmlFor="ArtSubCatagory-status">Status</label>
              <div className="ArtSubCatagory-form__select-wrap">
                <select
                  id="ArtSubCatagory-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <FiChevronDown className="ArtSubCatagory-select-arrow" size={16} />
              </div>
            </div>

            {/* Error & Success Alerts */}
            {error && (
              <div className="ArtSubCatagory-alert ArtSubCatagory-alert--error" role="alert">
                <FiAlertCircle size={18} />
                <div>
                  <strong>Validation Notice</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="ArtSubCatagory-alert ArtSubCatagory-alert--success" role="status">
                <FiCheck size={18} />
                <div>
                  <strong>Success</strong>
                  <p>{success}</p>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="ArtSubCatagory-form__actions">
              <button
                type="submit"
                className="ArtSubCatagory-button ArtSubCatagory-button--primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <FiLoader className="ArtSubCatagory-spin" size={16} />
                    <span>Saving...</span>
                  </>
                ) : editingId !== null ? (
                  <>
                    <FiCheck size={16} />
                    <span>Update Subcategory</span>
                  </>
                ) : (
                  <>
                    <FiPlus size={16} />
                    <span>Create Subcategory</span>
                  </>
                )}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="ArtSubCatagory-button ArtSubCatagory-button--secondary"
                  onClick={handleCancelEdit}
                >
                  <FiX size={15} />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </form>
        </aside>

        {/* ===================================
            RIGHT PANEL: TABLE & FILTER
        ==================================== */}
        <main className="ArtSubCatagory-table-panel">
          <div className="ArtSubCatagory-table-header">
            <div>
              <h2>Subcategories List</h2>
              <span className="ArtSubCatagory-badge">
                {filteredSubcategories.length}{" "}
                {filteredSubcategories.length === 1 ? "Item" : "Items"}
              </span>
            </div>

            <div className="ArtSubCatagory-filters">
              {/* Filter by Category */}
              <div className="ArtSubCatagory-filter-select">
                <FiFolder size={15} />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  aria-label="Filter by parent category"
                >
                  <option value="All Categories">All Categories</option>
                  {categories.map((c) => {
                    const cId = c._id || c.id;
                    return (
                      <option key={cId} value={cId}>
                        {c.name}
                      </option>
                    );
                  })}
                </select>
                <FiChevronDown size={14} className="ArtSubCatagory-filter-arrow" />
              </div>

              {/* Search input */}
              <div className="ArtSubCatagory-search">
                <FiSearch size={15} />
                <input
                  type="text"
                  placeholder="Search subcategory..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search subcategories"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="ArtSubCatagory-search-clear"
                  >
                    <FiX size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="ArtSubCatagory-loading">
              <FiLoader className="ArtSubCatagory-spin" size={24} />
              <p>Loading subcategories from database...</p>
            </div>
          ) : filteredSubcategories.length === 0 ? (
            <div className="ArtSubCatagory-empty">
              <FiLayers size={36} />
              <h3>No Subcategories Found</h3>
              <p>
                {searchTerm || filterCategory !== "All Categories"
                  ? "Try resetting your filter or search query."
                  : "No subcategories have been created yet. Use the form on the left to add one."}
              </p>
            </div>
          ) : (
            <div className="ArtSubCatagory-table-wrap">
              <table className="ArtSubCatagory-table">
                <thead>
                  <tr>
                    <th>Subcategory</th>
                    <th>Parent Category</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="ArtSubCatagory-th--actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubcategories.map((sub) => {
                    const subId = sub._id || sub.id;
                    const catName = sub.category?.name || sub.categoryName || "—";
                    const isSelected = editingId === subId;

                    return (
                      <tr
                        key={subId}
                        className={isSelected ? "ArtSubCatagory-row--selected" : ""}
                      >
                        <td>
                          <div className="ArtSubCatagory-cell-title">
                            <strong>{sub.name}</strong>
                            {sub.description && (
                              <small>{sub.description}</small>
                            )}
                          </div>
                        </td>

                        <td>
                          <span className="ArtSubCatagory-category-pill">
                            <FiFolder size={12} />
                            {catName}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`ArtSubCatagory-status-badge ArtSubCatagory-status-badge--${(
                              sub.status || "active"
                            ).toLowerCase()}`}
                          >
                            <span className="ArtSubCatagory-status-dot" />
                            {sub.status || "Active"}
                          </span>
                        </td>

                        <td>
                          <span className="ArtSubCatagory-date">
                            {sub.createdAt
                              ? new Date(sub.createdAt).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "—"}
                          </span>
                        </td>

                        <td className="ArtSubCatagory-td--actions">
                          <button
                            type="button"
                            className="ArtSubCatagory-action-btn ArtSubCatagory-action-btn--edit"
                            onClick={() => handleEdit(sub)}
                            title="Edit Subcategory"
                            aria-label={`Edit ${sub.name}`}
                          >
                            <FiEdit2 size={14} />
                          </button>

                          <button
                            type="button"
                            className="ArtSubCatagory-action-btn ArtSubCatagory-action-btn--delete"
                            onClick={() => setDeleteId(subId)}
                            title="Delete Subcategory"
                            aria-label={`Delete ${sub.name}`}
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* =====================================
          DELETE CONFIRMATION MODAL
      ====================================== */}
      {deleteId !== null && (
        <div
          className="ArtSubCatagory-modal-backdrop"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="ArtSubCatagory-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="ArtSubCatagory-modal__icon">
              <FiTrash2 size={24} />
            </div>
            <h3>Delete Subcategory?</h3>
            <p>
              Are you sure you want to delete{" "}
              <strong>"{deletingItem?.name || "this subcategory"}"</strong> under{" "}
              <strong>"{deletingItem?.category?.name || deletingItem?.categoryName || "parent category"}"</strong>? This action cannot be undone.
            </p>
            <div className="ArtSubCatagory-modal__actions">
              <button
                type="button"
                className="ArtSubCatagory-button ArtSubCatagory-button--secondary"
                onClick={() => setDeleteId(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ArtSubCatagory-button ArtSubCatagory-button--danger"
                onClick={handleDeleteConfirm}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ArtSubCatagory;
