import React, { useState } from "react";
import "./inventory.css";

export default function InventoryPredictor() {
  const [products, setProducts] = useState([]);

  // --- Example watch-related products (you can replace with API fetch)
  const sampleData = [
    {
      name: "Rolex Submariner Bracelet",
      inventory: 6,
      sales: 12,
      lead: 10,
    },
    {
      name: "Seiko Diver Silicone Strap",
      inventory: 40,
      sales: 8,
      lead: 5,
    },
    {
      name: "G-Shock CR1220 Battery",
      inventory: 15,
      sales: 20,
      lead: 7,
    },
    {
      name: "Omega Planet Ocean Bezel",
      inventory: 50,
      sales: 6,
      lead: 14,
    },
    {
      name: "Citizen Eco-Drive Strap",
      inventory: 9,
      sales: 11,
      lead: 10,
    },
    {
      name: "Orient Mako Steel Bracelet",
      inventory: 33,
      sales: 5,
      lead: 6,
    },
  ];

  // --- Simple reorder logic
  const analyzeProducts = () => {
    const updated = sampleData.map((p) => {
      const daysOfCover = (p.inventory / p.sales) * 7; // convert weekly sales to days
      const reorder = daysOfCover <= p.lead ? "Reorder" : "Safe";
      return { ...p, status: reorder };
    });

    setProducts(updated);
  };

  return (
    <div className="inventory-container">
      <h1>Watch Inventory Reorder Dashboard</h1>
      <button className="analyze-btn" onClick={analyzeProducts}>
        Analyze Inventory
      </button>

      {products.length > 0 && (
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Inventory</th>
              <th>Avg Sales/Wk</th>
              <th>Lead Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p, index) => (
              <tr key={index} className={p.status === "Reorder" ? "reorder-row" : ""}>
                <td>{p.name}</td>
                <td>{p.inventory}</td>
                <td>{p.sales}</td>
                <td>{p.lead} days</td>
                <td className={p.status === "Reorder" ? "red" : "green"}>
                  {p.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
