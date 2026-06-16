"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function QuoteDetailPage() {
  const { id } = useParams();

  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/quotes`);
      const data = await res.json();

      const found = data.find((q: any) => q.id === id);

      setQuote(found);
      setLoading(false);
    };

    load();
  }, [id]);

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading quote...
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="p-10 text-center text-red-500">
        Quote not found
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">
        Quote Summary
      </h1>

      <div className="border rounded p-6 space-y-3 bg-white shadow">
        <p><b>Name:</b> {quote.name}</p>
        <p><b>Product:</b> {quote.product?.name}</p>
        <p><b>Tier:</b> {quote.tier?.name}</p>
        <p><b>Seats:</b> {quote.seats}</p>
        <p><b>Term:</b> {quote.term}</p>
        <p><b>Discount:</b> {quote.discount}%</p>

        <div className="border-t pt-4">
          <p className="text-lg font-semibold">
            Subtotal: ${quote.subtotal}
          </p>

          <p className="text-xl font-bold text-green-600">
            Total: ${quote.total}
          </p>
        </div>
      </div>

      {/* line items */}
      <div className="mt-6">
        <h2 className="font-semibold mb-2">
          Pricing Breakdown
        </h2>

        <div className="space-y-2">
          {quote.items?.map((item: any) => (
            <div
              key={item.id}
              className="border p-3 rounded text-sm"
            >
              <div className="font-medium">
                {item.label}
              </div>
              <div className="text-gray-500">
                {item.formula}
              </div>
              <div className="font-bold">
                ${item.amount}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}