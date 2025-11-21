import { BrowserRouter, Route, Routes } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";
import { PropertyPage } from "./pages/PropertyPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/property/:listingId" element={<PropertyPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
