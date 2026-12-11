import { it, expect, describe, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import Product from "./Product";

vi.mock("../api/client", async () => {
  const actual = await vi.importActual("../api/client");
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  };
});

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

describe("Product Component", () => {
  let product;
  let loadCart;

  beforeEach(() => {
    vi.clearAllMocks();
    product = {
      id: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
      image: "images/products/athletic-cotton-socks-6-pairs.jpg",
      name: "Black and Gray Athletic Cotton Socks - 6 Pairs",
      rating: {
        stars: 4.5,
        count: 87,
      },
      priceCents: 1090,
      keywords: ["socks", "sports", "apparel"],
    };

    loadCart = vi.fn();
    useAuth.mockReturnValue({ user: { id: "user-1", name: "Alice", email: "alice@example.com" } });
  });

  it("displays the product detail correctly", () => {
    render(
      <MemoryRouter>
        <Product product={product} loadCart={loadCart} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("Black and Gray Athletic Cotton Socks - 6 Pairs"),
    ).toBeInTheDocument();

    expect(screen.getByText("$10.90")).toBeInTheDocument();

    expect(screen.getByTestId("product-image")).toHaveAttribute(
      "src",
      "/images/products/athletic-cotton-socks-6-pairs.jpg",
    );

    expect(screen.getByTestId("product-rating-stars")).toHaveAttribute(
      "src",
      "/images/ratings/rating-45.png",
    );

    expect(screen.getByText("87")).toBeInTheDocument();
  });

  it("adds product to cart when authenticated", async () => {
    apiClient.post.mockResolvedValueOnce({ data: {} });

    render(
      <MemoryRouter>
        <Product product={product} loadCart={loadCart} />
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    await user.click(screen.getByTestId("add-to-cart-button"));
    expect(apiClient.post).toHaveBeenCalledWith(
      "/api/cart-items",
      {
        productId: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
        quantity: 1,
      },
    );
    expect(loadCart).toHaveBeenCalled();
  });

  it("redirects to login when unauthenticated user clicks Add to Cart", async () => {
    useAuth.mockReturnValue({ user: null });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Product product={product} loadCart={loadCart} />} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    await user.click(screen.getByTestId("add-to-cart-button"));

    expect(apiClient.post).not.toHaveBeenCalled();
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });
});
