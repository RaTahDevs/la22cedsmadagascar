function Header() {
  return (
    <header className="site-header">
      <div className="container text-center py-4">
        <div className="d-flex align-items-center justify-content-center gap-3">
          <img
            src="/public/Logo22ceds.gif"
            alt="Logo"
            className="site-logo"
            style={{
              width: "2cm",
              height: "2cm",
              objectFit: "contain",
            }}
          />

          <h1 className="site-title mb-0">La XXIIᵉ C.E.D.S Madagascar</h1>
        </div>
      </div>
    </header>
  );
}

export default Header;
