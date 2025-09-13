import Home from "./home";

// For now, the restaurants page shows the same content as the home page
// This provides a dedicated /restaurants route that users might expect
export default function Restaurants() {
  return <Home />;
}