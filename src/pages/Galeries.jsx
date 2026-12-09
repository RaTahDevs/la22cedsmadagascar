
import { useEffect, useState } from "react";
import "./Galeries.css";

function Galeries() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);

  async function chargerPhotos() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/photos");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Impossible de charger les photos.");
      }

      setPhotos(data.photos || []);
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    chargerPhotos();
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    function gererClavier(event) {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      }

      if (event.key === "ArrowRight") {
        setSelectedIndex((index) => (index + 1) % photos.length);
      }

      if (event.key === "ArrowLeft") {
        setSelectedIndex(
          (index) => (index - 1 + photos.length) % photos.length
        );
      }
    }

    document.addEventListener("keydown", gererClavier);

    return () => {
      document.removeEventListener("keydown", gererClavier);
    };
  }, [selectedIndex, photos.length]);

  function obtenirLienTelechargement(photo) {
    return `/api/download-photo?id=${encodeURIComponent(photo.id)}`;
  }

  return (
    <section className="galeries-page">
      <div className="galeries-header">
        <span className="galeries-subtitle">
          XXIIᵉ PROMOTION C.E.D.S MADAGASCAR
        </span>

        <h1>Nos Galeries Photos</h1>

        <p>
          Revivez les moments forts, les rencontres et les souvenirs
          inoubliables de notre promotion.
        </p>

        {!loading && !error && (
          <div className="galeries-counter">
            {photos.length} photo{photos.length > 1 ? "s" : ""}
          </div>
        )}
      </div>

      {loading && (
        <div className="galeries-message">
          <div className="galeries-spinner"></div>
          <p>Chargement de nos souvenirs...</p>
        </div>
      )}

      {!loading && error && (
        <div className="galeries-message galeries-error">
          <p>{error}</p>
          <button onClick={chargerPhotos}>Réessayer</button>
        </div>
      )}

      {!loading && !error && photos.length === 0 && (
        <div className="galeries-message">
          <p>Aucune photo n'est disponible pour le moment.</p>
        </div>
      )}

      {!loading && !error && photos.length > 0 && (
        <div className="galeries-grid">
          {photos.map((photo, index) => (
            <div className="galeries-item-wrapper" key={photo.id}>
              <button
                className="galeries-item"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Afficher la photo ${index + 1} : ${photo.name}`}
              >
                <img
                  src={photo.thumbnailUrl}
                  alt={`Souvenir de la XXIIe promotion, photo ${index + 1}`}
                  loading="lazy"
                />

                <span className="galeries-zoom">
                  <i className="bi bi-arrows-fullscreen"></i>
                </span>
              </button>

              <a
                className="galeries-download"
                href={obtenirLienTelechargement(photo)}
                download
                aria-label={`Télécharger ${photo.name}`}
                title="Télécharger cette photo"
              >
                <i className="bi bi-download"></i>
              </a>
            </div>
          ))}
        </div>
      )}

      {selectedIndex !== null && photos[selectedIndex] && (
        <div
          className="galeries-lightbox"
          onClick={() => setSelectedIndex(null)}
          role="presentation"
        >
          <button
            className="galeries-close"
            onClick={() => setSelectedIndex(null)}
            aria-label="Fermer"
          >
            <i className="bi bi-x-lg"></i>
          </button>

          <button
            className="galeries-nav galeries-prev"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedIndex(
                (selectedIndex - 1 + photos.length) % photos.length
              );
            }}
            aria-label="Photo précédente"
          >
            <i className="bi bi-chevron-left"></i>
          </button>

          <div
            className="galeries-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={photos[selectedIndex].thumbnailUrl}
              alt={`Photo ${selectedIndex + 1}`}
            />

            <div className="galeries-lightbox-actions">
              <p>
                Photo {selectedIndex + 1} / {photos.length}
              </p>

              <a
                className="galeries-download-lightbox"
                href={obtenirLienTelechargement(photos[selectedIndex])}
                download
              >
                <i className="bi bi-download"></i>
                Télécharger la photo
              </a>
            </div>
          </div>

          <button
            className="galeries-nav galeries-next"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedIndex((selectedIndex + 1) % photos.length);
            }}
            aria-label="Photo suivante"
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      )}
    </section>
  );
}

export default Galeries;
