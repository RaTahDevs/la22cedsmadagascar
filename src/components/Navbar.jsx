
import { NavLink } from "react-router-dom";

function Navbar() {
  const menus = [
    { label: "Accueil", path: "/" },
    { label: "Présentation", path: "/presentation" },
    { label: "Les auditeurs", path: "/auditeurs" },
    { label: "Sortie de promotion", path: "/sortie" },
    { label: "Galeries", path: "/galeries" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <nav className="navbar navbar-expand-lg navbar-dark site-navbar">
      <div className="container">

        <span className="navbar-brand d-lg-none">
          22ᵉ C.E.D.S
        </span>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Ouvrir le menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav mx-auto">

            {menus.map((menu) => (
              <li className="nav-item" key={menu.path}>
                <NavLink
                  to={menu.path}
                  end={menu.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  {menu.label}
                </NavLink>
              </li>
            ))}

          </ul>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
