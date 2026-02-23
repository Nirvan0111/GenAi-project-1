const React = require("react");

/**
 * Phase 5: Frontend UI Page
 *
 * This component is designed to be used as a page in a Next.js app,
 * but is written as a plain React component for now so it can be
 * rendered and tested in isolation.
 *
 * Layout and styling are inspired by the reference Uber Eats screenshot.
 */
function RecommendationsPage({ children }) {
  return (
    <div style={styles.appShell}>
      <header style={styles.header}>
        <div style={styles.brandSection}>
          <span style={styles.brandLogo}>🍽</span>
          <span style={styles.brandText}>AI Eats</span>
        </div>
        <div style={styles.headerControls}>
          <div style={styles.deliveryToggle}>
            <button style={{ ...styles.toggleButton, ...styles.toggleActive }}>Delivery</button>
            <button style={styles.toggleButton}>Pickup</button>
          </div>
          <div style={styles.locationSection}>
            <span style={styles.locationLabel}>Now</span>
            <span style={styles.locationDivider}>•</span>
            <span style={styles.locationValue}>Bangalore · Indiranagar</span>
          </div>
          <div style={styles.searchBar}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              placeholder="Search for a restaurant, cuisine, or dish"
              style={styles.searchInput}
            />
          </div>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.iconButton}>🧑</button>
          <button style={styles.iconButton}>🛒</button>
        </div>
      </header>

      <main style={styles.main}>
        <nav style={styles.categoryRow} aria-label="Top categories">
          {[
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
          ].map((label) => (
            <button key={label} style={styles.categoryChip}>
              <span style={styles.categoryIcon}>🍽</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <section style={styles.bannerRow} aria-label="Promotions">
          <div style={{ ...styles.bannerCard, ...styles.bannerPrimary }}>
            <h2 style={styles.bannerTitle}>Crave it? Get it.</h2>
            <p style={styles.bannerSubtitle}>
              Search for a favorite restaurant, cuisine, or dish powered by AI.
            </p>
          </div>
          <div style={styles.bannerCard}>
            <h3 style={styles.bannerSmallTitle}>Get matched with top-rated spots</h3>
            <p style={styles.bannerSmallText}>AI-curated picks just for you.</p>
          </div>
          <div style={styles.bannerCard}>
            <h3 style={styles.bannerSmallTitle}>No extra effort</h3>
            <p style={styles.bannerSmallText}>We explain why each place fits your vibe.</p>
          </div>
        </section>

        <section aria-label="Featured recommendations" style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Featured on AI Eats</h2>
            <button style={styles.sectionLink}>See all</button>
          </div>
          <div style={styles.cardRow}>
            {["Jack in the Box", "Papa Johns Pizza", "MJ Sushi", "Fire Bird"].map(
              (name, idx) => (
                <article key={name} style={styles.restaurantCard}>
                  <div style={styles.restaurantImagePlaceholder} />
                  <div style={styles.restaurantBody}>
                    <h3 style={styles.restaurantName}>{name}</h3>
                    <p style={styles.restaurantMeta}>
                      4.{idx + 3}★ · 20–30 min · $$ · Popular nearby
                    </p>
                    <p style={styles.restaurantReasoning}>
                      Great match based on your price range, location, and cuisine preferences.
                    </p>
                  </div>
                </article>
              )
            )}
          </div>
        </section>

        <section aria-label="Stores near you" style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Stores near you</h2>
            <button style={styles.sectionLink}>See all</button>
          </div>
          <div style={styles.storeRow}>
            {["BevMo!", "7-Eleven", "Safeway", "CVS", "Walgreens", "Gopuff"].map((store) => (
              <div key={store} style={styles.storeBadge}>
                <div style={styles.storeAvatar} />
                <span style={styles.storeName}>{store}</span>
                <span style={styles.storeMeta}>20 min</span>
              </div>
            ))}
          </div>
        </section>

        {/* Slot for wiring real recommendations later */}
        {children}
      </main>
    </div>
  );
}

const styles = {
  appShell: {
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    backgroundColor: "#f5f5f5",
    minHeight: "100vh",
    color: "#111",
  },
  header: {
    display: "flex",
    alignItems: "center",
    padding: "12px 24px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e5e5e5",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  brandSection: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginRight: 24,
  },
  brandLogo: {
    fontSize: 24,
  },
  brandText: {
    fontWeight: 700,
    fontSize: 20,
  },
  headerControls: {
    display: "flex",
    flex: 1,
    alignItems: "center",
    gap: 16,
  },
  deliveryToggle: {
    display: "flex",
    borderRadius: 999,
    backgroundColor: "#f3f3f3",
    padding: 2,
  },
  toggleButton: {
    border: "none",
    borderRadius: 999,
    padding: "6px 12px",
    background: "transparent",
    cursor: "pointer",
    fontSize: 13,
  },
  toggleActive: {
    backgroundColor: "#000",
    color: "#fff",
  },
  locationSection: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    fontSize: 13,
    color: "#555",
  },
  locationLabel: {
    fontWeight: 500,
  },
  locationDivider: {
    opacity: 0.5,
  },
  locationValue: {
    fontWeight: 400,
  },
  searchBar: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#f3f3f3",
    borderRadius: 999,
    padding: "4px 10px",
    flex: 1,
  },
  searchIcon: {
    marginRight: 6,
    fontSize: 14,
  },
  searchInput: {
    border: "none",
    outline: "none",
    background: "transparent",
    width: "100%",
    fontSize: 13,
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginLeft: 16,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 999,
    border: "1px solid #e5e5e5",
    backgroundColor: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  main: {
    maxWidth: 1120,
    margin: "0 auto",
    padding: "16px 24px 40px",
  },
  categoryRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    overflowX: "auto",
    paddingBottom: 8,
    marginBottom: 16,
  },
  categoryChip: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px 12px",
    borderRadius: 12,
    border: "1px solid #e5e5e5",
    backgroundColor: "#fff",
    minWidth: 72,
    fontSize: 12,
    cursor: "pointer",
    gap: 4,
  },
  categoryIcon: {
    fontSize: 18,
  },
  bannerRow: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr",
    gap: 12,
    marginBottom: 24,
  },
  bannerCard: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: "#fff7e6",
  },
  bannerPrimary: {
    background:
      "linear-gradient(135deg, rgba(255,210,64,1) 0%, rgba(255,160,80,1) 50%, rgba(255,230,180,1) 100%)",
    color: "#111",
  },
  bannerTitle: {
    margin: 0,
    fontSize: 28,
    fontWeight: 700,
  },
  bannerSubtitle: {
    marginTop: 8,
    fontSize: 14,
  },
  bannerSmallTitle: {
    margin: 0,
    fontSize: 15,
    fontWeight: 600,
  },
  bannerSmallText: {
    marginTop: 6,
    fontSize: 13,
  },
  section: {
    marginTop: 16,
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
  },
  sectionLink: {
    border: "none",
    background: "transparent",
    fontSize: 13,
    color: "#0073ff",
    cursor: "pointer",
  },
  cardRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 12,
  },
  restaurantCard: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    display: "flex",
    flexDirection: "column",
  },
  restaurantImagePlaceholder: {
    background:
      "linear-gradient(135deg, rgba(255,240,200,1) 0%, rgba(255,210,160,1) 50%, rgba(255,230,190,1) 100%)",
    height: 110,
  },
  restaurantBody: {
    padding: 10,
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  restaurantName: {
    margin: 0,
    fontSize: 14,
    fontWeight: 600,
  },
  restaurantMeta: {
    margin: 0,
    fontSize: 12,
    color: "#666",
  },
  restaurantReasoning: {
    margin: 0,
    marginTop: 4,
    fontSize: 12,
    color: "#333",
  },
  storeRow: {
    display: "flex",
    gap: 16,
    overflowX: "auto",
    paddingBottom: 4,
  },
  storeBadge: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: 80,
    gap: 4,
  },
  storeAvatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    background:
      "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,120,120,1))",
  },
  storeName: {
    fontSize: 12,
    fontWeight: 600,
  },
  storeMeta: {
    fontSize: 11,
    color: "#666",
  },
};

module.exports = {
  RecommendationsPage,
};

