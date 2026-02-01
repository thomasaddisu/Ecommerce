import axios from "axios";
import { useState, useEffect } from "react";
import "./CheckoutPage.css";
import "./checkout-header.css";
import CheckoutHeader from "./checkoutHeader";
import PaymentSummary from "./PaymentSummary";
import OrderSumamry from "./OrderSummary";

function CheckoutPage({ cart }) {
  const [deliveryOptions, setDeliveryOptions] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);

  useEffect(() => {
    axios
      .get("/api/delivery-options?expand=estimatedDeliveryTime")
      .then((res) => setDeliveryOptions(res.data));

    axios.get("/api/payment-summary").then((res) => {
      setPaymentSummary(res.data);
    });
  }, []);

  
  return (
    <>
      <title>Checkout</title>

      <CheckoutHeader />

      <div className="checkout-page">
        <div className="page-title">Review your order</div>

        <div className="checkout-grid">
          <OrderSumamry cart={cart} deliveryOptions={deliveryOptions}/>

          <PaymentSummary paymentSummary={paymentSummary}/>
        </div>
      </div>
    </>
  );
}

export default CheckoutPage;
