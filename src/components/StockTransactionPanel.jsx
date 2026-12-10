import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { createProductTransaction, getProductTransactions } from "../services/productService";

const formatDateTime = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function StockTransactionPanel({ productId, isAdmin, onTransactionComplete }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transactionType, setTransactionType] = useState("stock_in");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        setLoading(true);
        setError(null);
        const data = await getProductTransactions(productId);

        if (active) {
          setTransactions(data.transactions || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load stock transactions");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTransactions();

    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const quantityNumber = Number(quantity);
    if (!Number.isInteger(quantityNumber) || quantityNumber < 1) {
      await Swal.fire({
        title: "Invalid quantity",
        text: "Quantity must be a positive whole number.",
        icon: "warning",
      });
      return;
    }

    setSubmitting(true);

    try {
      const result = await createProductTransaction(productId, {
        transaction_type: transactionType,
        quantity: quantityNumber,
        reason: reason.trim() || null,
      });

      setTransactions((prev) => [result.transaction, ...prev]);
      setQuantity("");
      setReason("");
      onTransactionComplete?.(result.product);

      await Swal.fire({
        title: "Stock updated",
        text: `Stock is now ${result.product.stock_quantity} units.`,
        icon: "success",
        confirmButtonColor: "#3085d6",
      });
    } catch (err) {
      await Swal.fire({
        title: "Error!",
        text: err.message || "Failed to record stock transaction.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg bg-background p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-secondary-text">Stock Transactions</p>
          <p className="text-xs text-secondary-text">Track stock-in and stock-out changes</p>
        </div>
        {isAdmin && (
          <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
            Admin controls
          </span>
        )}
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[140px_120px_1fr_auto]">
          <select
            value={transactionType}
            onChange={(event) => setTransactionType(event.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-primary-text outline-none focus:border-accent"
          >
            <option value="stock_in">Stock In</option>
            <option value="stock_out">Stock Out</option>
          </select>
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Qty"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-primary-text outline-none focus:border-accent"
            required
          />
          <input
            type="text"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Reason (optional)"
            maxLength="500"
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-primary-text outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-primary-text transition hover:bg-[#e4b521] disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Record"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-secondary-text">Loading transactions...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : transactions.length === 0 ? (
        <p className="text-sm text-secondary-text">No stock transactions yet.</p>
      ) : (
        <div className="space-y-2">
          {transactions.map((transaction) => {
            const isStockIn = transaction.transaction_type === "stock_in";
            return (
              <div
                key={transaction.id}
                className="flex flex-col gap-1 rounded-xl bg-surface p-3 ring-1 ring-border/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
                      isStockIn
                        ? "bg-green-100 text-green-700 ring-green-200"
                        : "bg-red-100 text-red-700 ring-red-200"
                    }`}
                  >
                    {isStockIn ? "+" : "-"}{transaction.quantity}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-primary-text">
                      {isStockIn ? "Stock In" : "Stock Out"}
                    </p>
                    <p className="text-xs text-secondary-text">{transaction.reason || "No reason provided"}</p>
                  </div>
                </div>
                <p className="text-xs text-secondary-text">{formatDateTime(transaction.created_at)}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StockTransactionPanel;
