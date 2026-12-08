
import { NavLink } from "react-router-dom";

function Navbar() {
  const menus = [
    { label: "Accueil", path: "/" },
    { label: "Booklet", path: "/presentation" },
    { label: "Sortie de promotion", path: "/sortie" },
    { label: "Galeries", path: "/galeries" },
  ];

  return (
    <nav className="navbar navbar-dark site-navbar">
      <div className="container">
        <ul className="navbar-nav flex-row justify-content-center w-100">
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
    </nav>
  );
}

export default Navbar;
