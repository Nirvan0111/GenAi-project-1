export const metadata = {
  title: "FoodFinder – AI Restaurant Recommendations",
  description: "AI-powered restaurant recommendations",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}

