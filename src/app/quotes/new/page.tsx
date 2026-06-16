"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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
    id: string;
    name: string;
  };
}

interface SelectedAddon {
  tierFeatureId: string;
}

export default function NewQuotePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);

  const [addons, setAddons] = useState<Addon[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<
    SelectedAddon[]
  >([]);

  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [tierId, setTierId] = useState("");

  const [seats, setSeats] = useState(1);
  const [term, setTerm] = useState("MONTHLY");
  const [discount, setDiscount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      const [productsRes, tiersRes] =
        await Promise.all([
          fetch("/api/products"),
          fetch("/api/tiers"),
        ]);

      setProducts(await productsRes.json());
      setTiers(await tiersRes.json());
    }

    fetchData();
  }, []);

  // Fetch add-ons whenever tier changes
  useEffect(() => {
    async function fetchAddons() {
      if (!tierId) {
        setAddons([]);
        setSelectedAddons([]);
        return;
      }

      const res = await fetch(
        `/api/tiers/${tierId}/addons`
      );

      const data = await res.json();

      setAddons(data);
      setSelectedAddons([]);
    }

    fetchAddons();
  }, [tierId]);

  const filteredTiers = tiers.filter(
    (tier) => tier.productId === productId
  );

  const handleSubmit = async (
    e: React.SyntheticEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          name,
          productId,
          tierId,
          seats,
          term,
          discount,
          addons: selectedAddons,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            "Failed to create quote"
        );
        setLoading(false);
        return;
      }

      router.push(
        `/quotes/${data.quoteId}`
      );
    } catch (err) {
      setError(
        "Something went wrong"
      );
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">
        Create Quote
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* Quote Name */}
        <input
          className="w-full border p-2 rounded"
          placeholder="Quote Name"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        {/* Product */}
        <select
          className="w-full border p-2 rounded"
          value={productId}
          onChange={(e) => {
            setProductId(
              e.target.value
            );
            setTierId("");
          }}
        >
          <option value="">
            Select Product
          </option>

          {products.map((product) => (
            <option
              key={product.id}
              value={product.id}
            >
              {product.name}
            </option>
          ))}
        </select>

        {/* Tier */}
        <select
          className="w-full border p-2 rounded"
          value={tierId}
          onChange={(e) =>
            setTierId(
              e.target.value
            )
          }
        >
          <option value="">
            Select Tier
          </option>

          {filteredTiers.map((tier) => (
            <option
              key={tier.id}
              value={tier.id}
            >
              {tier.name}
            </option>
          ))}
        </select>

        {/* Add-ons */}
        <div className="border rounded p-4">
          <h3 className="font-semibold mb-2">
            Available Add-ons
          </h3>

          {addons.length === 0 && (
            <p className="text-gray-500 text-sm">
              No add-ons available
            </p>
          )}

          <div className="space-y-2">
            {addons.map((addon) => (
              <label
                key={addon.id}
                className="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (
                      e.target.checked
                    ) {
                      setSelectedAddons(
                        (prev) => [
                          ...prev,
                          {
                            tierFeatureId:
                              addon.id,
                          },
                        ]
                      );
                    } else {
                      setSelectedAddons(
                        (prev) =>
                          prev.filter(
                            (a) =>
                              a.tierFeatureId !==
                              addon.id
                          )
                      );
                    }
                  }}
                />

                <span>
                  {
                    addon.feature
                      .name
                  }{" "}
                  •{" "}
                  {
                    addon.pricingModel
                  }{" "}
                  • $
                  {addon.price}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Seats */}
        <input
          type="number"
          min={1}
          className="w-full border p-2 rounded"
          value={seats}
          onChange={(e) =>
            setSeats(
              Number(
                e.target.value
              )
            )
          }
        />

        {/* Term */}
        <select
          className="w-full border p-2 rounded"
          value={term}
          onChange={(e) =>
            setTerm(
              e.target.value
            )
          }
        >
          <option value="MONTHLY">
            Monthly
          </option>

          <option value="ANNUAL">
            Annual (15% off)
          </option>

          <option value="TWO_YEAR">
            Two Year (25%
            off)
          </option>
        </select>

        {/* Discount */}
        <input
          type="number"
          min={0}
          max={100}
          className="w-full border p-2 rounded"
          placeholder="Discount %"
          value={discount}
          onChange={(e) =>
            setDiscount(
              Number(
                e.target.value
              )
            )
          }
        />

        {error && (
          <p className="text-red-500">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded"
        >
          {loading
            ? "Creating..."
            : "Create Quote"}
        </button>
      </form>
    </div>
  );
}