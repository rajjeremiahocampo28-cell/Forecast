import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

export default function App() {
  const [rawProducts, setRawProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [showReorderOnly, setShowReorderOnly] = useState(false);
  const [sortDesc, setSortDesc] = useState(true);
  const [safetyDays, setSafetyDays] = useState(7); 
  const [forecasted, setForecasted] = useState(false);

  
  useEffect(() => {
    fetch("/products.json")
      .then((r) => r.json())
      .then((data) => {
        
        const normalized = data.map((p, i) => ({
          id: p.id ?? i + 1,
          name: p.name ?? `Product ${i + 1}`,
          inventory: Number(p.inventory ?? p.currentInventory ?? p.currentInventoryLevel ?? 0),
          sales: Number(p.sales ?? p.avgSalesPerWeek ?? p.avg_sales ?? 0),
          lead: Number(p.lead ?? p.leadTime ?? p.daysToReplenish ?? 0),
          
          needsReorder: false,
          lastReorderedAt: null,
        }));
        setRawProducts(normalized);
        setProducts(normalized);
      })
      .catch((err) => {
        console.error("Failed loading products.json", err);
      });
  }, []);

  
  const runForecast = () => {
    const updated = rawProducts.map((p) => {
      // days_of_cover = (inventory / avgSalesPerWeek) * 7
      const daysOfCover = p.sales > 0 ? (p.inventory / p.sales) * 7 : Infinity;
      // reorder if daysOfCover <= lead + safetyDays
      const needsReorder = daysOfCover <= p.lead + Number(safetyDays);
      return { ...p, daysOfCover: Math.round(daysOfCover * 10) / 10, needsReorder };
    });
    setProducts(updated);
    setForecasted(true);
  };

  
  const handleReorderClick = (id) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              inventory: Number(p.inventory) + 30, 
              needsReorder: false,
              lastReorderedAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  
  const visible = useMemo(() => {
    let list = products.slice();

    if (q.trim() !== "") {
      const term = q.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(term));
    }

    if (showReorderOnly) list = list.filter((p) => p.needsReorder);

    list.sort((a, b) => (sortDesc ? b.inventory - a.inventory : a.inventory - b.inventory));

    return list;
  }, [products, q, showReorderOnly, sortDesc]);

  const totalNeed = products.filter((p) => p.needsReorder).length;

  return (
    <div className="neon-app">
      { }
      <header
        className="neon-header"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('/mnt/data/86d8951e-d475-42e4-8bd7-adfa09e3d9b6.png')`,
        }}
      >
        <h1>Inventory Forecast Dashboard</h1>
        <p className="subtitle"> Watch inventory forecast</p>
      </header>

      <main className="neon-main">
        <div className="controls">
          <div className="left-controls">
            <button className="btn primary" onClick={runForecast}>
              Generate Forecast
            </button>

            <button
              className="btn"
              onClick={() => setSortDesc((s) => !s)}
              title="Toggle sort by inventory"
            >
              Sort by Inventory {sortDesc ? "↓" : "↑"}
            </button>

            <button
              className="btn"
              onClick={() => setShowReorderOnly((v) => !v)}
              title="Toggle show reorder only"
            >
              {showReorderOnly ? "Show All" : "Show Reorder Only"}
            </button>
          </div>

          <div className="right-controls">
            <label className="small">
              Safety days:
              <input
                className="small-input"
                type="number"
                value={safetyDays}
                min={0}
                onChange={(e) => setSafetyDays(Number(e.target.value))}
              />
            </label>

            <input
              className="search"
              placeholder="Search product..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="summary-row">
          <div>Total products: {products.length}</div>
          <div className="neon-count">Total products needing reorder: {totalNeed}</div>
          <div>{forecasted ? "Forecast generated" : "Forecast not yet generated"}</div>
        </div>

        <div className="table-wrap">
          <table className="neon-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Current Inventory</th>
                <th>Avg Sales / wk</th>
                <th>Days to Replenish</th>
                <th>Days of Cover</th>
                <th>Reorder?</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className={p.needsReorder ? "row-reorder" : ""}>
                  <td>{p.name}</td>
                  <td>{p.inventory}</td>
                  <td>{p.sales}</td>
                  <td>{p.lead}</td>
                  <td>{p.daysOfCover ?? "-"}</td>
                  <td className="reorder-cell">
                    {p.needsReorder ? (
                      <button className="btn danger" onClick={() => handleReorderClick(p.id)}>
                        Reorder
                      </button>
                    ) : (
                      <span className="ok-badge">OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visible.length === 0 && <div className="empty">No products to show</div>}
        </div>

        <footer className="neon-footer">
          <small>
            Tip: adjust safety days to be more/less conservative. Reorder button simulates receiving +30 units.
          </small>
        </footer>
      </main>
    </div>
  );
}
