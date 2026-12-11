
import { useEffect, useState } from "react";
import "./Galeries.css";

function Galeries() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [albumSelectionne, setAlbumSelectionne] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  async function chargerAlbums() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/albums");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Impossible de charger les albums.");
      }

      setAlbums(data.albums || []);
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    chargerAlbums();
  }, []);

  const medias = albumSelectionne?.medias || [];

  const photos = medias.filter((media) =>
    media.mimeType?.startsWith("image/")
  );

  const nombreVideos = medias.filter((media) =>
    media.mimeType?.startsWith("video/")
  ).length;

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

  function obtenirLienTelechargement(media) {
    return `/api/download-media?id=${encodeURIComponent(media.id)}`;
  }

  function obtenirLienTelechargementAlbum(album) {
    return `/api/download-album?id=${encodeURIComponent(album.id)}`;
  }

  function ouvrirAlbum(album) {
    setAlbumSelectionne(album);
    setSelectedIndex(null);
  }

  function retournerAuxAlbums() {
    setAlbumSelectionne(null);
    setSelectedIndex(null);
  }

  return (
    <section className="galeries-page">
      <div className="galeries-header">
        <span className="galeries-subtitle">
          XXIIᵉ PROMOTION C.E.D.S MADAGASCAR
        </span>

        <h1>Nos Galeries Photos et Vidéos</h1>

        <p>
          Revivez les moments forts, les rencontres et les souvenirs
          inoubliables de notre promotion.
        </p>

        {!loading && !error && !albumSelectionne && (
          <div className="galeries-counter">
            {albums.length} album{albums.length > 1 ? "s" : ""} disponible
            {albums.length > 1 ? "s" : ""}
          </div>
        )}

        {albumSelectionne && (
          <div className="galeries-album-actions">
            <button
              className="galeries-back-button"
              onClick={retournerAuxAlbums}
            >
              <i className="bi bi-arrow-left"></i>
              Retour aux albums
            </button>

            <a
              className="galeries-download-album"
              href={obtenirLienTelechargementAlbum(albumSelectionne)}
            >
              <i className="bi bi-file-earmark-zip"></i>
              Télécharger l'album (ZIP)
            </a>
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
          <button onClick={chargerAlbums}>Réessayer</button>
        </div>
      )}

      {!loading && !error && !albumSelectionne && albums.length === 0 && (
        <div className="galeries-message">
          <p>Aucun album n'est disponible pour le moment.</p>
        </div>
      )}

      {!loading && !error && !albumSelectionne && albums.length > 0 && (
        <div className="galeries-albums-grid">
          {albums.map((album) => {
            const premiereImage = album.medias?.find((media) =>
              media.mimeType?.startsWith("image/")
            );

            const couverture =
              premiereImage?.thumbnailUrl || album.medias?.[0]?.thumbnailUrl;

            const nombrePhotos = album.medias?.filter((media) =>
              media.mimeType?.startsWith("image/")
            ).length || 0;

            const nombreVideos = album.medias?.filter((media) =>
              media.mimeType?.startsWith("video/")
            ).length || 0;

            return (
              <button
                className="galeries-album-card"
                key={album.id}
                onClick={() => ouvrirAlbum(album)}
              >
                <div className="galeries-album-cover">
                  {couverture ? (
                    <img src={couverture} alt={album.name} loading="lazy" />
                  ) : (
                    <div className="galeries-album-placeholder">
                      <i className="bi bi-images"></i>
                    </div>
                  )}

                  <span className="galeries-album-overlay">
                    <i className="bi bi-folder2-open"></i>
                    Voir l'album
                  </span>
                </div>

                <div className="galeries-album-info">
                  <h3>{album.name}</h3>

                  <p>
                    <span>
                      <i className="bi bi-image"></i>
                      {nombrePhotos} photo{nombrePhotos > 1 ? "s" : ""}
                    </span>

                    <span>
                      <i className="bi bi-camera-video"></i>
                      {nombreVideos} vidéo{nombreVideos > 1 ? "s" : ""}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!loading && !error && albumSelectionne && (
        <>
          <div className="galeries-album-heading">
            <h2>{albumSelectionne.name}</h2>

            <p>
              {photos.length} photo{photos.length > 1 ? "s" : ""} et{" "}
              {nombreVideos} vidéo{nombreVideos > 1 ? "s" : ""}
            </p>
          </div>

          {medias.length === 0 ? (
            <div className="galeries-message">
              <p>Cet album ne contient aucun média.</p>
            </div>
          ) : (
            <div className="galeries-grid">
              {medias.map((media) => {
                const estUnePhoto = media.mimeType?.startsWith("image/");
                const indexPhoto = photos.findIndex(
                  (photo) => photo.id === media.id
                );

                return (
                  <div className="galeries-item-wrapper" key={media.id}>
                    {estUnePhoto ? (
                      <button
                        className="galeries-item"
                        onClick={() => setSelectedIndex(indexPhoto)}
                        aria-label={`Afficher ${media.name}`}
                      >
                        <img
                          src={media.thumbnailUrl}
                          alt={media.name}
                          loading="lazy"
                        />

                        <span className="galeries-zoom">
                          <i className="bi bi-arrows-fullscreen"></i>
                        </span>
                      </button>
                    ) : (
                      <div className="galeries-video">
                        <iframe
                          src={`https://drive.google.com/file/d/${media.id}/preview`}
                          title={media.name}
                          allow="autoplay"
                          allowFullScreen
                        ></iframe>
                      </div>
                    )}

                    <a
                      className="galeries-download"
                      href={obtenirLienTelechargement(media)}
                      aria-label={`Télécharger ${media.name}`}
                      title="Télécharger ce média"
                    >
                      <i className="bi bi-download"></i>
                    </a>

                    <div className="galeries-media-name" title={media.name}>
                      {media.name}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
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

          {photos.length > 1 && (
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
          )}

          <div
            className="galeries-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={photos[selectedIndex].thumbnailUrl}
              alt={photos[selectedIndex].name}
            />

            <div className="galeries-lightbox-actions">
              <p>
                Photo {selectedIndex + 1} / {photos.length}
              </p>

              <a
                className="galeries-download-lightbox"
                href={obtenirLienTelechargement(photos[selectedIndex])}
              >
                <i className="bi bi-download"></i>
                Télécharger la photo
              </a>
            </div>
          </div>

          {photos.length > 1 && (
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
          )}
        </div>
      )}
    </section>
  );
}

export default Galeries;
