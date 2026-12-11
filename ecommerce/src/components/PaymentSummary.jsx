import { useState } from "react";
import { useNavigate } from "react-router";
import apiClient from "../api/client";
import formatMoney from "../utils/money";

export default function PaymentSummary({ paymentSummary, loadCart }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const createOrder = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      await apiClient.post("/api/orders");
      await loadCart();
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to place order");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="payment-summary">
      <div className="payment-summary-title">Payment Summary</div>

      {paymentSummary && (
        <>
          <div className="payment-summary-row">
            <div>Items {paymentSummary.totalItems}:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.productCostCents)}
            </div>
          </div>

          <div className="payment-summary-row">
            <div>Shipping &amp; handling:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.shippingCostCents)}
            </div>
          </div>

          <div className="payment-summary-row subtotal-row">
            <div>Total before tax:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.totalCostBeforeTaxCents)}
            </div>
          </div>

          <div className="payment-summary-row">
            <div>Estimated tax (10%):</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.taxCents)}
            </div>
          </div>

          <div className="payment-summary-row total-row">
            <div>Order total:</div>
            <div className="payment-summary-money">
              {formatMoney(paymentSummary.totalCostCents)}
            </div>
          </div>

          {error && (
            <div style={{ color: "#991b1b", fontSize: "13px", marginBottom: "8px" }}>
              {error}
            </div>
          )}

          <button
            className="place-order-button button-primary"
            onClick={createOrder}
            disabled={isSubmitting || paymentSummary.totalItems === 0}
          >
            {isSubmitting ? "Placing order..." : "Place your order"}
          </button>
        </>
      )}
    </div>
  );
}
