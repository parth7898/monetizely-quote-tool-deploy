"use client";

import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
}

interface Tier {
  id: string;
  name: string;
  productId: string;
}

interface Addon {
  id: string;
  pricingModel: string | null;
  price: number | null;
  feature: {
    name: string;
  };
}

interface SelectedAddon {
  tierFeatureId: string;
}

export default function QuoteBuilderTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [addons, setAddons] = useState<Addon[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<SelectedAddon[]>([]);

  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [tierId, setTierId] = useState("");

  const [seats, setSeats] = useState(1);
  const [term, setTerm] = useState("MONTHLY");
  const [discount, setDiscount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const [p, t] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/tiers"),
      ]);

      setProducts(await p.json());
      setTiers(await t.json());
    };

    load();
  }, []);

  useEffect(() => {
    const loadAddons = async () => {
      if (!tierId) {
        setAddons([]);
        setSelectedAddons([]);
        return;
      }

      const res = await fetch(`/api/tiers/${tierId}/addons`);
      const data = await res.json();

      console.log("ADDONS API RESPONSE:", data);

      setAddons(data);
      setSelectedAddons([]);
    };

    loadAddons();
  }, [tierId]);

  const filteredTiers = tiers.filter(
    (t) => t.productId === productId
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    // 🔥 DEBUG LOG 1 (FULL PAYLOAD BEFORE SEND)
    const payload = {
      name,
      productId,
      tierId,
      seats: Number(seats) || 1,
      term,
      discount: Number(discount) || 0,
      addons: selectedAddons.map((a) => ({
        tierFeatureId: a.tierFeatureId,
      })),
    };

    console.log("🚀 SENDING PAYLOAD:", payload);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      // 🔥 DEBUG LOG 2 (RESPONSE)
      console.log("📩 RESPONSE:", data);

      if (!res.ok) {
        console.error("❌ ERROR RESPONSE:", data);
        setError(data.error || "Failed to create quote");
        setLoading(false);
        return;
      }

      window.location.href = `/quotes/${data.quoteId}`;
    } catch (err) {
      console.error("❌ CATCH ERROR:", err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">
        Create Quote
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          className="w-full border p-2 rounded"
          placeholder="Quote Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="w-full border p-2 rounded"
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            setTierId("");
            setSelectedAddons([]);
          }}
        >
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={tierId}
          onChange={(e) => setTierId(e.target.value)}
        >
          <option value="">Select Tier</option>
          {filteredTiers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        {/* Addons */}
        <div className="border p-4 rounded">
          <h3 className="font-semibold mb-2">Add-ons</h3>

          {addons.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No add-ons available
            </p>
          ) : (
            addons.map((addon) => (
              <label key={addon.id} className="flex gap-2 items-center mb-2">
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedAddons((prev) => [
                        ...prev,
                        { tierFeatureId: addon.id },
                      ]);
                    } else {
                      setSelectedAddons((prev) =>
                        prev.filter(
                          (a) => a.tierFeatureId !== addon.id
                        )
                      );
                    }
                  }}
                />

                <span className="text-sm">
                  {addon.feature.name} • {addon.pricingModel} • $
                  {addon.price ?? 0}
                </span>
              </label>
            ))
          )}
        </div>

        <input
          type="number"
          min={1}
          className="w-full border p-2 rounded"
          value={seats}
          onChange={(e) =>
            setSeats(e.target.value === "" ? 1 : Number(e.target.value))
          }
        />

        <select
          className="w-full border p-2 rounded"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        >
          <option value="MONTHLY">Monthly</option>
          <option value="ANNUAL">Annual</option>
          <option value="TWO_YEAR">Two Year</option>
        </select>

      <input
          type="number"
          min={0}
          max={100}
          className="w-full border p-2 rounded"
          value={discount}
          onChange={(e) => {
            const val = e.target.value;

            // allow empty input (DO NOT force 0)
            setDiscount(val === "" ? 0 : Number(val));
          }}
      />

        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded"
        >
          {loading ? "Creating..." : "Create Quote"}
        </button>
      </form>
    </div>
  );
}