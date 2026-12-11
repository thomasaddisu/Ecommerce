import { useEffect, useState } from "react";
import apiClient from "../../api/client";
import Header from "../../components/Header";
import "./homepage.css";
import ProductGrid from "../../components/ProductGrid";

function HomePage({ cart, loadCart }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await apiClient.get("/api/products");
        setProducts(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <>
      <title>Homepage</title>

      <Header cart={cart}></Header>
      <div className="home-page">
        <ProductGrid products={products} loadCart={loadCart} />
      </div>
    </>
  );
}

export default HomePage;
