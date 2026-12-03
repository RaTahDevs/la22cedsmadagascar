
function Sortie() {
  return (
    <main className="container py-4 py-md-5">
      {/* Présentation de la soirée */}
      <section className="sortie-presentation">
        <h2 className="page-title">
          LA GRANDE SOIRÉE DU CEDS
          <div>- 22ème promotion -</div>
        </h2>

        <p className="sortie-intro">
          La XXIIᵉ promotion « Jean Ralaimongo » vous donne rendez-vous
          pour célébrer ensemble ce moment privilégié de convivialité et
          de prestige.
        </p>

        <h3 className="sortie-subtitle">
          🥂 GRANDE SOIRÉE DU CEDS
        </h3>

        <div className="sortie-infos">
          <p>📅 Jeudi 3 décembre 2026</p>
          <p>🕢 À partir de 19h30</p>
          <p>📍 CCI Ivato – Antananarivo</p>
          <p>🎟️ Les billets sont disponibles maintenant !</p>
          <p>💰 Participation : 200 000 Ar</p>
        </div>

        <p className="sortie-message">
          Ne manquez pas ce rendez-vous exceptionnel.
        </p>

        <div className="sortie-contacts">
          <h3>Contactez :</h3>
          <p>
            👉 Président de la promotion :{" "}
            <a href="tel:0349916777">034 99 167 77</a>
          </p>
          <p>
            👉 Vice-président de la promotion :{" "}
            <a href="tel:0340631607">034 06 316 07</a>
          </p>
        </div>

        <div className="sortie-devise">
          <p>✨ Fihavanana tsy ravan’ny taona</p>
          <p>✨ Fihavanana tsy ravan’ny toerana</p>
        </div>
      </section>

      {/* Aperçu de l'invitation */}
      <section className="sortie-invitation">
        <h2 className="page-title">INVITATION</h2>

        <div className="invitation-image-container">
          <img
            src="/invitation.jpg"
            alt="Invitation à la grande soirée de la XXIIᵉ promotion CEDS"
            className="invitation-image"
          />
        </div>
      </section>
    </main>
  );
}

export default Sortie;
