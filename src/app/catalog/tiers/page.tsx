"use client";

import { useEffect, useState } from "react";
import { tierSchema } from "@/validations/tier";

interface Product {
  id: string;
  name: string;
}

interface Tier {
  id: string;
  name: string;
  basePricePerSeat: number;
  product: Product;
}

export default function TiersPage() {
  const [name, setName] = useState("");
  const [basePricePerSeat, setBasePricePerSeat] = useState("");
  const [productId, setProductId] = useState("");
  const [error, setError] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);

  const fetchData = async () => {
    const [p, t] = await Promise.all([
      fetch("/api/products"),
      fetch("/api/tiers"),
    ]);

    setProducts(await p.json());
    setTiers(await t.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    const result = tierSchema.safeParse({
      name,
      productId,
      basePricePerSeat: Number(basePricePerSeat),
    });

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    await fetch("/api/tiers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    });

    setName("");
    setBasePricePerSeat("");
    fetchData();
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Tiers</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <select
          className="border p-2 w-full"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="">Select Product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          className="border p-2 w-full"
          placeholder="Tier name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="border p-2 w-full"
          type="number"
          placeholder="Base price"
          value={basePricePerSeat}
          onChange={(e) => setBasePricePerSeat(e.target.value)}
        />

        {error && <p className="text-red-500">{error}</p>}

        <button className="bg-black text-white px-4 py-2">
          Add Tier
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {tiers.map((t) => (
          <div key={t.id} className="border p-2">
            {t.name} - {t.product.name} - $
            {t.basePricePerSeat}
          </div>
        ))}
      </div>
    </div>
  );
}