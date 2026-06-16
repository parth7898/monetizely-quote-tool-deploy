"use client";

import { useEffect, useState } from "react";
import { tierFeatureSchema } from "@/validations/tierFeature";

interface Tier {
  id: string;
  name: string;
}

interface Feature {
  id: string;
  name: string;
}

export default function ConfigurePage() {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);

  const [tierId, setTierId] = useState("");
  const [featureId, setFeatureId] = useState("");
  const [availability, setAvailability] = useState("INCLUDED");
  const [pricingModel, setPricingModel] = useState("FIXED");
  const [price, setPrice] = useState("");

  const [configs, setConfigs] = useState<any[]>([]);
  const [error, setError] = useState("");

  const fetchData = async () => {
    const [t, f, c] = await Promise.all([
      fetch("/api/tiers"),
      fetch("/api/features"),
      fetch("/api/tier-features"),
    ]);

    setTiers(await t.json());
    setFeatures(await f.json());
    setConfigs(await c.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    const result = tierFeatureSchema.safeParse({
      tierId,
      featureId,
      availability,
      pricingModel:
        availability === "ADDON"
          ? pricingModel
          : null,
      price:
        availability === "ADDON"
          ? Number(price)
          : null,
    });

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    await fetch("/api/tier-features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    });

    setPrice("");
    fetchData();
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">
        Configure Tier Features
      </h1>

      <form onSubmit={handleSubmit} className="space-y-3 border p-4">
        <select className="border p-2 w-full" value={tierId} onChange={(e) => setTierId(e.target.value)}>
          <option value="">Select Tier</option>
          {tiers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select className="border p-2 w-full" value={featureId} onChange={(e) => setFeatureId(e.target.value)}>
          <option value="">Select Feature</option>
          {features.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>

        <select className="border p-2 w-full" value={availability} onChange={(e) => setAvailability(e.target.value)}>
          <option value="INCLUDED">Included</option>
          <option value="ADDON">Addon</option>
          <option value="NOT_AVAILABLE">Not Available</option>
        </select>

        {availability === "ADDON" && (
          <>
            <select className="border p-2 w-full" value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
              <option value="FIXED">Fixed</option>
              <option value="PER_SEAT">Per Seat</option>
              <option value="PERCENTAGE">Percentage</option>
            </select>

            <input className="border p-2 w-full" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </>
        )}

        {error && <p className="text-red-500">{error}</p>}

        <button className="bg-black text-white px-4 py-2">
          Save
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {configs.map((c, i) => (
          <div key={i} className="border p-2">
            {c.tier.name} → {c.feature.name} → {c.availability}
          </div>
        ))}
      </div>
    </div>
  );
}