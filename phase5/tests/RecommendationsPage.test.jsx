const React = require("react");
const { render, screen } = require("@testing-library/react");
const { RecommendationsPage } = require("../RecommendationsPage.jsx");

describe("Phase 5: RecommendationsPage UI", () => {
  test("renders header with brand, delivery toggle, and search bar", () => {
    render(<RecommendationsPage />);

    expect(screen.getByText("AI Eats")).toBeInTheDocument();
    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Pickup")).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(
      "Search for a restaurant, cuisine, or dish"
    );
    expect(searchInput).toBeInTheDocument();
  });

  test("renders category chips similar to reference layout", () => {
    render(<RecommendationsPage />);

    const categories = [
      "Grocery",
      "Pizza",
      "Fast Food",
      "Chinese",
      "Sushi",
      "Mexican",
      "Indian",
      "Healthy",
      "Thai",
      "Desserts",
      "Burgers",
    ];

    categories.forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  test("renders featured and stores sections like the reference page", () => {
    render(<RecommendationsPage />);

    expect(screen.getByText("Featured on AI Eats")).toBeInTheDocument();
    expect(screen.getAllByText("See all")).toHaveLength(2);
    expect(screen.getByText("Stores near you")).toBeInTheDocument();

    const featuredCards = [
      "Jack in the Box",
      "Papa Johns Pizza",
      "MJ Sushi",
      "Fire Bird",
    ];

    featuredCards.forEach((name) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });

    const stores = ["BevMo!", "7-Eleven", "Safeway", "CVS", "Walgreens", "Gopuff"];
    stores.forEach((store) => {
      expect(screen.getByText(store)).toBeInTheDocument();
    });
  });

  test("renders children content slot for real recommendations", () => {
    render(
      <RecommendationsPage>
        <div data-testid="recommendations-slot">Recommendations go here</div>
      </RecommendationsPage>
    );

    expect(screen.getByTestId("recommendations-slot")).toBeInTheDocument();
  });
});

