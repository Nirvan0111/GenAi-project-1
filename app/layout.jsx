export const metadata = {
  title: "AI Eats",
  description: "AI-powered restaurant recommendations",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}

