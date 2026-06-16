"use client";

import { useEffect, useState } from "react";
import { featureSchema } from "@/validations/feature";

interface Feature {
  id: string;
  name: string;
}

export default function FeaturesTab() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [features, setFeatures] = useState<Feature[]>([]);

  const fetchFeatures = async () => {
    const res = await fetch("/api/features");
    const data = await res.json();

    setFeatures(data);
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const result = featureSchema.safeParse({
      name,
    });

    if (!result.success) {
      setError(
        result.error.issues[0].message
      );

      return;
    }

    await fetch("/api/features", {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(
        result.data
      ),
    });

    setName("");

    fetchFeatures();
  };

  return (
    <div className="max-w-2xl p-6">
      <h2 className="text-2xl font-bold mb-4">
        Features
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-3"
      >
        <input
          className="border p-2 w-full rounded"
          placeholder="Feature name"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        {error && (
          <p className="text-red-500">
            {error}
          </p>
        )}

        <button
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add Feature
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {features.map((feature) => (
          <div
            key={feature.id}
            className="border p-3 rounded"
          >
            {feature.name}
          </div>
        ))}
      </div>
    </div>
  );
}