
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configuration du lecteur PDF
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

function Presentation() {
  const [numPages, setNumPages] = useState(null);
  const [pageWidth, setPageWidth] = useState(0);
  const [error, setError] = useState(false);

  const bookletRef = useRef(null);

  // Adaptation automatique à la largeur de l'écran
  useEffect(() => {
    function updateWidth() {
      if (bookletRef.current) {
        setPageWidth(bookletRef.current.clientWidth);
      }
    }

    updateWidth();

    window.addEventListener("resize", updateWidth);

    return () => {
      window.removeEventListener("resize", updateWidth);
    };
  }, []);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setError(false);
  }

  return (
    <main className="container py-3 py-md-4">

      {/* En-tête du booklet */}
      <div className="booklet-header">
        <h2 className="page-title">Booklet de la XXIIᵉ promotion</h2>

        <a
          href="/BookletXXIIeme.pdf"
          download="BookletXXIIeme.pdf"
          className="booklet-download"
        >
          <i className="bi bi-download"></i>
          Télécharger
        </a>
      </div>

      {/* Affichage du PDF */}
      <section className="booklet-viewer" ref={bookletRef}>

        <Document
          file="/BookletXXIIeme.pdf"
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={() => setError(true)}
          loading={<p className="booklet-message">Chargement du booklet...</p>}
          error={
            <p className="booklet-message">
              Impossible de charger le booklet.
            </p>
          }
        >
          {pageWidth > 0 && numPages &&
            Array.from(new Array(numPages), (_, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                width={pageWidth}
              />
            ))}
        </Document>

        {error && (
          <p className="booklet-message">
            Vérifiez que le fichier BookletXXIIeme.pdf est bien présent
            dans le dossier public.
          </p>
        )}

      </section>

    </main>
  );
}

export default Presentation;
