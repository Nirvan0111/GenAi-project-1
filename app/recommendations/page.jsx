import RecommendationsClient from "./RecommendationsClient";

// CJS interop import for the Phase 5 component
import phase5 from "../../phase5/RecommendationsPage.jsx";

const RecommendationsPage = phase5?.RecommendationsPage || phase5?.default?.RecommendationsPage;

export default function Page() {
  if (!RecommendationsPage) {
    return (
      <div style={{ padding: 24 }}>
        Failed to load Phase 5 UI component (`phase5/RecommendationsPage.jsx`).
      </div>
    );
  }

  return (
    <RecommendationsPage>
      <RecommendationsClient />
    </RecommendationsPage>
  );
}

