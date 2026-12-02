
import { useState } from "react";

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz-0bS9f_QnmvU5VurvIC6QRCASddIlu4CaFZBu93oUByQHPqm_FzG5RL-wLSiPDySk1A/exec";

const initialForm = {
  nom: "",
  email: "",
  contact: "",
  relation: "",
  commentaire: "",
};

function Home() {
  const [formData, setFormData] = useState(initialForm);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  function handleReset() {
    setFormData(initialForm);
    setStatus("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setIsSending(true);
    setStatus("");

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: new URLSearchParams(formData),
      });

      setFormData(initialForm);

      setStatus(
        "Votre demande a été transmise. Merci pour votre contribution !"
      );
    } catch (error) {
      setStatus(
        "Une erreur de connexion est survenue. Veuillez réessayer."
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="container py-4 py-md-5">
      <h5 className="page-title text-center mb-4">
        Bienvenue sur le site officiel de la XXIIᵉ promotion du C.E.D.S Madagascar
      </h5>

      {/* Vidéo de présentation de la promotion */}
      <section className="home-video-section mb-4">
        <video
          className="home-video"
          src="/Auditeurs.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Vidéo de présentation des auditeurs de la XXIIᵉ promotion du C.E.D.S Madagascar"
        >
          Votre navigateur ne prend pas en charge la lecture vidéo.
        </video>
      </section>

      <section className="visitor-section">
        <div className="visitor-intro">
          <h2>Votre message nous intéresse</h2>
          <p>
            Vous souhaitez nous adresser un commentaire, une suggestion,
            des vœux ou simplement prendre contact avec notre promotion ?
            Nous serons heureux de vous lire.
          </p>
        </div>

        <form className="visitor-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nom">Nom et prénom(s) *</label>
            <input
              type="text"
              id="nom"
              name="nom"
              className="form-control"
              placeholder="Votre nom et vos prénoms"
              autoComplete="name"
              value={formData.nom}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Adresse e-mail *</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              placeholder="exemple@email.com"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact">Contact téléphonique *</label>
            <input
              type="tel"
              id="contact"
              name="contact"
              className="form-control"
              placeholder="Votre numéro de téléphone"
              autoComplete="tel"
              value={formData.contact}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="relation">
              Votre relation avec la XXIIᵉ promotion *
            </label>
            <select
              id="relation"
              name="relation"
              className="form-select"
              value={formData.relation}
              onChange={handleChange}
              required
            >
              <option value="">-- Sélectionnez votre relation --</option>
              <option value="Auditeur de la XXIIe promotion">
                Auditeur de la XXIIᵉ promotion
              </option>
              <option value="Ancien auditeur du CEDS">
                Ancien auditeur du C.E.D.S
              </option>
              <option value="Encadreur ou formateur">
                Encadreur ou formateur
              </option>
              <option value="Partenaire">Partenaire</option>
              <option value="Famille ou proche">Famille ou proche</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="commentaire">
              Commentaire, suggestion ou vœux
            </label>
            <textarea
              id="commentaire"
              name="commentaire"
              className="form-control"
              rows="5"
              placeholder="Écrivez votre message ici..."
              value={formData.commentaire}
              onChange={handleChange}
            />
          </div>

          <p className="form-required-note">
            * Champs obligatoires
          </p>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-submit"
              disabled={isSending}
            >
              {isSending ? "Envoi en cours..." : "Envoyer"}
            </button>

            <button
              type="button"
              className="btn-reset"
              onClick={handleReset}
              disabled={isSending}
            >
              Effacer
            </button>
          </div>

          {status && (
            <p className="form-status" role="status" aria-live="polite">
              {status}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

export default Home;
