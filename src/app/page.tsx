"use client";

import { useState } from "react";

import ProductsTab from "@/components/dashboard/ProductsTab";
import FeaturesTab from "@/components/dashboard/FeaturesTab";
import TiersTab from "@/components/dashboard/TiersTab";
import ConfigureTab from "@/components/dashboard/ConfigureTab";
import QuoteBuilderTab from "@/components/dashboard/QuoteBuilderTab";

export default function DashboardPage() {
  const [tab, setTab] =
    useState("products");

  const tabs = [
    {
      key: "products",
      label: "Products",
    },
    {
      key: "features",
      label: "Features",
    },
    {
      key: "tiers",
      label: "Tiers",
    },
    {
      key: "configure",
      label: "Configure",
    },
    {
      key: "quotes",
      label: "Quote Builder",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-6">
        Monetizely Quote Tool
      </h1>

      <div className="flex gap-2 flex-wrap mb-8">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() =>
              setTab(t.key)
            }
            className={`px-4 py-2 rounded border ${
              tab === t.key
                ? "bg-black text-white"
                : "bg-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <ProductsTab />
      )}

      {tab === "features" && (
        <FeaturesTab />
      )}

      {tab === "tiers" && (
        <TiersTab />
      )}

      {tab === "configure" && (
        <ConfigureTab />
      )}

      {tab === "quotes" && (
        <QuoteBuilderTab />
      )}
    </div>
  );
}