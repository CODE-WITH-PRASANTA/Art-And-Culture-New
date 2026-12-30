import React, { useEffect, useState, useRef } from "react";
import {
  FiTruck,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiSave,
  FiAlertCircle,
  FiCheckCircle,
  FiLoader,
} from "react-icons/fi";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const SHIPPING_API_URL = `${API_BASE_URL}/api/shipping`;
import "./ShippingManagement.css";

const ShippingManagement = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [defaultShippingCharge, setDefaultShippingCharge] = useState("0");
  const [freeShippingAbove, setFreeShippingAbove] = useState("");
  const [enableTieredShipping, setEnableTieredShipping] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [tiers, setTiers] = useState([]);
  const [savedTiers, setSavedTiers] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const formRef = useRef(null);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(SHIPPING_API_URL);
      const json = await res.json();
      if (json.success && json.data) {
        const d = json.data;
        setDefaultShippingCharge(String(d.defaultShippingCharge ?? 0));
        setFreeShippingAbove(
          d.freeShippingAbove !== null && d.freeShippingAbove !== undefined
            ? String(d.freeShippingAbove)
            : ""
        );
        setEnableTieredShipping(
          d.enableTieredShipping !== undefined ? Boolean(d.enableTieredShipping) : true
        );
        setIsActive(d.isActive !== undefined ? Boolean(d.isActive) : true);
        const mapped = Array.isArray(d.tiers)
          ? d.tiers.map((t) => ({
              minAmount: String(t.minAmount ?? 0),
              maxAmount:
                t.maxAmount !== null && t.maxAmount !== undefined
                  ? String(t.maxAmount)
                  : "",
              charge: String(t.charge ?? 0),
              label: t.label || "",
            }))
          : [];
        setTiers(mapped);
        setSavedTiers(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch shipping config:", err);
      setError("Failed to load shipping settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const addTier = () => {
    setError("");
    setSuccess("");
    setTiers((prev) => [
      ...prev,
      { minAmount: "", maxAmount: "", charge: "", label: "" },
    ]);
    setEditingIndex(tiers.length);
  };

  const updateTier = (index, key, value) => {
    setError("");
    setSuccess("");
    setTiers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      return updated;
    });
  };

  const removeTier = (index) => {
    setError("");
    setSuccess("");
    setTiers((prev) => prev.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const persistConfig = async (nextTiers, customSuccessMsg) => {
    setError("");
    setSuccess("");

    const defCharge = Number(defaultShippingCharge);
    if (isNaN(defCharge) || defCharge < 0) {
      setError("Default shipping charge must be 0 or greater.");
      return false;
    }

    if (
      freeShippingAbove !== "" &&
      (isNaN(Number(freeShippingAbove)) || Number(freeShippingAbove) < 0)
    ) {
      setError("Free shipping threshold must be 0 or greater.");
      return false;
    }

    const cleanedTiers = [];
    for (let i = 0; i < nextTiers.length; i++) {
      const t = nextTiers[i];
      const min = Number(t.minAmount);
      const hasMax =
        t.maxAmount !== "" && t.maxAmount !== null && t.maxAmount !== undefined;
      const max = hasMax ? Number(t.maxAmount) : null;
      const ch = Number(t.charge);

      if (t.minAmount === "" || isNaN(min) || min < 0) {
        setError(`Slab #${i + 1}: Min Order must be 0 or greater.`);
        return false;
      }
      if (max !== null && (isNaN(max) || max < min)) {
        setError(`Slab #${i + 1}: Max Order must be >= Min Order.`);
        return false;
      }
      if (t.charge === "" || isNaN(ch) || ch < 0) {
        setError(`Slab #${i + 1}: Charge must be 0 or greater.`);
        return false;
      }

      cleanedTiers.push({
        minAmount: min,
        maxAmount: max,
        charge: ch,
        label: String(t.label || "").trim(),
      });
    }

    cleanedTiers.sort((a, b) => a.minAmount - b.minAmount);
    for (let i = 1; i < cleanedTiers.length; i++) {
      const prev = cleanedTiers[i - 1];
      const curr = cleanedTiers[i];
      if (prev.maxAmount === null || prev.maxAmount >= curr.minAmount) {
        setError(
          `Overlapping slabs: (₹${prev.minAmount}–${prev.maxAmount ?? "+"}) and (₹${curr.minAmount}–${curr.maxAmount ?? "+"}).`
        );
        return false;
      }
    }

    try {
      setSaving(true);
      const res = await fetch(SHIPPING_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultShippingCharge: defCharge,
          freeShippingAbove:
            freeShippingAbove !== "" ? Number(freeShippingAbove) : null,
          enableTieredShipping,
          isActive,
          tiers: cleanedTiers,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Failed to save shipping settings.");
        return false;
      }
      setEditingIndex(null);
      setSuccess(customSuccessMsg || "Shipping settings saved.");
      await fetchConfig();
      return true;
    } catch (err) {
      console.error("Error saving shipping config:", err);
      setError("Network error while saving shipping settings.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await persistConfig(tiers);
  };

  const handleEditFromTable = (idx) => {
    setEditingIndex(idx);
    setError("");
    setSuccess("");
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleDeleteFromTable = async (idx) => {
    const remaining = savedTiers.filter((_, i) => i !== idx);
    await persistConfig(remaining, "Shipping slab deleted.");
  };

  return (
    <section className="ShippingMgmt">
      <header className="ShippingMgmt-header">
        <h1>Shipping Management</h1>
      </header>

      {error && (
        <div className="ShippingMgmt-alert ShippingMgmt-alert--error" role="alert">
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="ShippingMgmt-alert ShippingMgmt-alert--success" role="status">
          <FiCheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="ShippingMgmt-loading">
          <FiLoader size={24} className="ShippingMgmt-spin" />
          <span>Loading...</span>
        </div>
      ) : (
        <>
          <form className="ShippingMgmt-card" ref={formRef} onSubmit={handleSave}>
            <div className="ShippingMgmt-card-head">
              <div className="ShippingMgmt-icon-box">
                <FiTruck size={20} />
              </div>
              <h2>Shipping Charges &amp; Slabs</h2>
            </div>

            <div className="ShippingMgmt-toggles">
              <label className="ShippingMgmt-toggle-label">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span>Enable Shipping Charges</span>
              </label>

              <label className="ShippingMgmt-toggle-label">
                <input
                  type="checkbox"
                  checked={enableTieredShipping}
                  onChange={(e) => setEnableTieredShipping(e.target.checked)}
                />
                <span>Enable Amount Slabs</span>
              </label>
            </div>

            <div className="ShippingMgmt-base-fields">
              <div className="ShippingMgmt-field">
                <label htmlFor="defaultShippingCharge">
                  Default Shipping Charge (₹) *
                </label>
                <input
                  id="defaultShippingCharge"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 50"
                  value={defaultShippingCharge}
                  onChange={(e) => setDefaultShippingCharge(e.target.value)}
                  required
                />
              </div>

              <div className="ShippingMgmt-field">
                <label htmlFor="freeShippingAbove">
                  Free Shipping Above (₹)
                </label>
                <input
                  id="freeShippingAbove"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 2000"
                  value={freeShippingAbove}
                  onChange={(e) => setFreeShippingAbove(e.target.value)}
                />
              </div>
            </div>

            {enableTieredShipping && (
              <div className="ShippingMgmt-slabs">
                <div className="ShippingMgmt-slabs-head">
                  <h3>Order-Amount Shipping Slabs</h3>
                  <button
                    type="button"
                    className="ShippingMgmt-add-btn"
                    onClick={addTier}
                  >
                    <FiPlus size={15} /> Add Slab
                  </button>
                </div>

                {tiers.length === 0 ? (
                  <div className="ShippingMgmt-empty-slabs">
                    No shipping slabs added.
                  </div>
                ) : (
                  <div className="ShippingMgmt-slab-list">
                    {tiers.map((tier, idx) => (
                      <div
                        className={`ShippingMgmt-slab-row ${
                          editingIndex === idx ? "ShippingMgmt-slab-row--highlight" : ""
                        }`}
                        key={idx}
                      >
                        <div className="ShippingMgmt-field">
                          <label>Min Order (₹) *</label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="500"
                            value={tier.minAmount}
                            onChange={(e) => updateTier(idx, "minAmount", e.target.value)}
                          />
                        </div>
                        <div className="ShippingMgmt-field">
                          <label>Max Order (₹)</label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="1000"
                            value={tier.maxAmount}
                            onChange={(e) => updateTier(idx, "maxAmount", e.target.value)}
                          />
                        </div>
                        <div className="ShippingMgmt-field">
                          <label>Charge (₹) *</label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="80"
                            value={tier.charge}
                            onChange={(e) => updateTier(idx, "charge", e.target.value)}
                          />
                        </div>
                        <div className="ShippingMgmt-field">
                          <label>Slab Label</label>
                          <input
                            type="text"
                            placeholder="Standard Slab"
                            value={tier.label}
                            onChange={(e) => updateTier(idx, "label", e.target.value)}
                          />
                        </div>
                        <button
                          type="button"
                          className="ShippingMgmt-del-btn"
                          onClick={() => removeTier(idx)}
                          title="Remove slab"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="ShippingMgmt-actions">
              <button
                type="submit"
                className="ShippingMgmt-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <FiLoader size={16} className="ShippingMgmt-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <FiSave size={16} /> Save Shipping Settings
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="ShippingMgmt-card ShippingMgmt-table-card">
            <div className="ShippingMgmt-card-head">
              <h2>Saved Shipping Slabs ({savedTiers.length})</h2>
            </div>

            {savedTiers.length === 0 ? (
              <div className="ShippingMgmt-empty-slabs">
                No saved shipping slabs.
              </div>
            ) : (
              <div className="ShippingMgmt-table-wrap">
                <table className="ShippingMgmt-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Slab Label</th>
                      <th>Order Amount Range</th>
                      <th>Shipping Charge</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedTiers.map((tier, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{tier.label || "Standard Slab"}</strong>
                        </td>
                        <td>
                          ₹{Number(tier.minAmount).toLocaleString("en-IN")} –{" "}
                          {tier.maxAmount !== ""
                            ? `₹${Number(tier.maxAmount).toLocaleString("en-IN")}`
                            : "Above"}
                        </td>
                        <td>
                          <span className="ShippingMgmt-charge-badge">
                            {Number(tier.charge) === 0
                              ? "FREE (₹0)"
                              : `₹${Number(tier.charge).toLocaleString("en-IN")}`}
                          </span>
                        </td>
                        <td>
                          <div className="ShippingMgmt-table-actions">
                            <button
                              type="button"
                              className="ShippingMgmt-edit-btn"
                              onClick={() => handleEditFromTable(idx)}
                            >
                              <FiEdit2 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="ShippingMgmt-table-del-btn"
                              onClick={() => handleDeleteFromTable(idx)}
                              disabled={saving}
                            >
                              <FiTrash2 size={14} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default ShippingManagement;
