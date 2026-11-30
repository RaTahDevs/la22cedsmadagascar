
import { Routes, Route } from "react-router-dom";

// Composants communs
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Pages
import Home from "./pages/Home";
import Presentation from "./pages/Presentation";
import Auditeurs from "./pages/Auditeurs";
import Sortie from "./pages/Sortie";
import Galeries from "./pages/Galeries";
import Contact from "./pages/Contact";

function App() {
  return (
    <div className="app-container">

      {/* En-tête */}
      <Header />

      {/* Menu de navigation */}
      <Navbar />

      {/* Contenu des pages */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/presentation" element={<Presentation />} />
          <Route path="/auditeurs" element={<Auditeurs />} />
          <Route path="/sortie" element={<Sortie />} />
          <Route path="/galeries" element={<Galeries />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>

      {/* Pied de page */}
      <Footer />

    </div>
  );
}

export default App;
