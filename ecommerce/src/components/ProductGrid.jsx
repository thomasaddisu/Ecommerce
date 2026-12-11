import Product from "./Product";

export default function ProductGrid({ products, loadCart }) {
  return (
    <>
      <div className="products-grid">
        {products.map((product) => (
          <Product key={product.id} product={product} loadCart={loadCart} />
        ))}
      </div>
    </>
  );
}
