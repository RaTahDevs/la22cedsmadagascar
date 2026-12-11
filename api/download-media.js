
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Méthode non autorisée.",
    });
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  const fileId = req.query.id;

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      error: "La clé API Google Drive n'est pas configurée.",
    });
  }

  if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    return res.status(400).json({
      success: false,
      error: "Identifiant de fichier invalide.",
    });
  }

  try {
    // Récupérer les informations du fichier
    const metadataUrl = new URL(
      `https://www.googleapis.com/drive/v3/files/${fileId}`
    );

    metadataUrl.searchParams.set("fields", "name,mimeType");
    metadataUrl.searchParams.set("key", apiKey);

    const metadataResponse = await fetch(metadataUrl);

    if (!metadataResponse.ok) {
      throw new Error(
        `Erreur lors de la récupération des informations : ${metadataResponse.status}`
      );
    }

    const metadata = await metadataResponse.json();

    if (
      !metadata.mimeType?.startsWith("image/") &&
      !metadata.mimeType?.startsWith("video/")
    ) {
      return res.status(400).json({
        success: false,
        error: "Ce fichier n'est pas une photo ou une vidéo.",
      });
    }

    // Récupérer le contenu du fichier sans le charger entièrement en mémoire
    const mediaUrl = new URL(
      `https://www.googleapis.com/drive/v3/files/${fileId}`
    );

    mediaUrl.searchParams.set("alt", "media");
    mediaUrl.searchParams.set("key", apiKey);

    const mediaResponse = await fetch(mediaUrl);

    if (!mediaResponse.ok || !mediaResponse.body) {
      throw new Error(
        `Erreur lors du téléchargement : ${mediaResponse.status}`
      );
    }

    const safeName = encodeURIComponent(metadata.name);

    res.setHeader("Content-Type", metadata.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename*=UTF-8''${safeName}`
    );

    // Transmission progressive du fichier
    const { Readable } = await import("node:stream");
    const stream = Readable.fromWeb(mediaResponse.body);

    stream.on("error", (error) => {
      console.error("Erreur de transmission :", error);
      res.destroy(error);
    });

    stream.pipe(res);
  } catch (error) {
    console.error("Erreur téléchargement média :", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: "Impossible de télécharger ce média.",
      });
    }

    res.destroy(error);
  }
}
