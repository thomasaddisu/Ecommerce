import { it, describe, beforeEach, vi, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import apiClient from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import HomePage from "./HomePage";

vi.mock("../../api/client", async () => {
  const actual = await vi.importActual("../../api/client");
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

vi.mock("../../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const sampleProducts = [
  {
    id: "e43638ce-6aa0-4b85-b27f-e1d07eb678c6",
    image: "images/products/athletic-cotton-socks-6-pairs.jpg",
    name: "Black and Gray Athletic Cotton Socks - 6 Pairs",
    rating: {
      stars: 4.5,
      count: 87,
    },
    priceCents: 1090,
    keywords: ["socks", "sports", "apparel"],
  },
  {
    id: "15b6fc6f-327a-4ec4-896f-486349e85a3d",
    image: "images/products/intermediate-composite-basketball.jpg",
    name: "Intermediate Size Basketball",
    rating: {
      stars: 4,
      count: 127,
    },
    priceCents: 2095,
    keywords: ["sports", "basketballs"],
  },
];

describe("Homepage component", () => {
  let loadCart;

  beforeEach(() => {
    vi.clearAllMocks();
    loadCart = vi.fn();
    useAuth.mockReturnValue({ user: null, logout: vi.fn() });

    apiClient.get.mockImplementation((urlPath) => {
      if (urlPath === "/api/products") {
        return Promise.resolve({ data: sampleProducts });
      }
      if (urlPath === "/api/products?search=socks") {
        return Promise.resolve({ data: [sampleProducts[0]] });
      }
      return Promise.resolve({ data: [] });
    });
  });

  it("displays the products and total cart quantity", async () => {
    render(
      <MemoryRouter>
        <HomePage
          cart={[
            { productId: "1", quantity: 2 },
            { productId: "2", quantity: 3 },
          ]}
          loadCart={loadCart}
        />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("cart-quantity")).toHaveTextContent("5");
    expect(screen.getByText("Ecommerce")).toBeInTheDocument();

    const productContainers = await screen.findAllByTestId("product-container");
    expect(productContainers.length).toBe(2);

    expect(
      within(productContainers[0]).getByText(
        "Black and Gray Athletic Cotton Socks - 6 Pairs",
      ),
    ).toBeInTheDocument();

    expect(
      within(productContainers[1]).getByText(
        "Intermediate Size Basketball",
      ),
    ).toBeInTheDocument();
  });

  it("filters products when searching from the header", async () => {
    render(
      <MemoryRouter>
        <HomePage cart={[]} loadCart={loadCart} />
      </MemoryRouter>,
    );

    await screen.findAllByTestId("product-container");

    const user = userEvent.setup();
    const searchInput = screen.getByPlaceholderText("Search products");
    await user.type(searchInput, "socks");
    await user.click(screen.getByRole("button", { name: "Search" }));

    const filteredContainers = await screen.findAllByTestId("product-container");
    expect(apiClient.get).toHaveBeenCalledWith("/api/products?search=socks");
    expect(filteredContainers).toHaveLength(1);
    expect(
      within(filteredContainers[0]).getByText(
        "Black and Gray Athletic Cotton Socks - 6 Pairs",
      ),
    ).toBeInTheDocument();
  });
});
