import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import apiClient from "../../api/client";
import Header from "../../components/Header";
import "./homepage.css";
import ProductGrid from "../../components/ProductGrid";

function HomePage({ cart, loadCart }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const search = searchParams.get("search") || "";

  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      setIsLoading(true);
      setError("");
      try {
        const endpoint = search
          ? `/api/products?search=${encodeURIComponent(search)}`
          : "/api/products";
        const response = await apiClient.get(endpoint);
        if (!ignore) {
          setProducts(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        console.error(err);
        if (!ignore) {
          setError("Unable to load products right now.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      ignore = true;
    };
  }, [search]);

  return (
    <>
      <title>Ecommerce</title>

      <Header cart={cart} />
      <div className="home-page">
        {search && (
          <div style={{ padding: "14px 20px 0", display: "flex", alignItems: "center", gap: "12px" }}>
            <span>
              Showing results for <strong>&ldquo;{search}&rdquo;</strong>
            </span>
            <button
              type="button"
              className="button-secondary"
              style={{ padding: "5px 10px", fontSize: "13px" }}
              onClick={() => navigate("/")}
            >
              Clear search
            </button>
          </div>
        )}

        {error && (
          <div style={{ padding: "24px", color: "#991b1b" }} role="alert">
            {error}
          </div>
        )}

        {!isLoading && !error && products.length === 0 ? (
          <div style={{ padding: "32px 24px", textAlign: "center", color: "#4b5563" }}>
            {search
              ? `No products matched "${search}".`
              : "No products available."}
          </div>
        ) : (
          <ProductGrid products={products} loadCart={loadCart} />
        )}
      </div>
    </>
  );
}

export default HomePage;
