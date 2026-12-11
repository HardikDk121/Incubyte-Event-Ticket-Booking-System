import HomePage from "./pages/HomePage";

export default function App() {
  const handleSearch = ({ query, location, date }) => {
    // Wire to GET /api/events?q=...&location=...&date=...
    console.log("Searching events:", { query, location, date });
  };

  return <HomePage onSearch={handleSearch} />;
}