"use client";

import { useEffect, useState } from "react";
import { productSchema } from "@/validations/product";

interface Product {
  id: string;
  name: string;
}

export default function ProductsTab() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  const fetchProducts = async () => {
    const res = await fetch("/api/products");
    const data = await res.json();

    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    const result = productSchema.safeParse({
      name,
    });

    if (!result.success) {
      setError(
        result.error.issues[0].message
      );

      return;
    }

    await fetch("/api/products", {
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

    fetchProducts();
  };

  return (
    <div className="max-w-2xl p-6">
      <h2 className="text-2xl font-bold mb-4">
        Products
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-3"
      >
        <input
          className="border p-2 w-full rounded"
          placeholder="Product name"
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
          Add Product
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {products.map((product) => (
          <div
            key={product.id}
            className="border p-3 rounded"
          >
            {product.name}
          </div>
        ))}
      </div>
    </div>
  );
}




