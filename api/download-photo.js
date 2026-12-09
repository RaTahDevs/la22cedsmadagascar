
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const { id } = req.query;
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;

  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return res.status(400).json({ error: "Identifiant de photo invalide." });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "La clé API Google Drive n'est pas configurée.",
    });
  }

  try {
    // Récupérer le nom et le type du fichier
    const metadataResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=name,mimeType&key=${apiKey}`
    );

    if (!metadataResponse.ok) {
      throw new Error("Impossible de récupérer les informations de la photo.");
    }

    const metadata = await metadataResponse.json();

    // Récupérer le fichier original
    const imageResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media&key=${apiKey}`
    );

    if (!imageResponse.ok) {
      throw new Error("Impossible de télécharger cette photo depuis Google Drive.");
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

    const fileName = metadata.name || "photo.jpg";
    const safeFileName = fileName.replace(/[\r\n"]/g, "_");
    const encodedFileName = encodeURIComponent(safeFileName);

    res.setHeader(
      "Content-Type",
      metadata.mimeType || "application/octet-stream"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="photo"; filename*=UTF-8''${encodedFileName}`
    );
    res.setHeader("Content-Length", imageBuffer.length);

    return res.status(200).send(imageBuffer);
  } catch (error) {
    console.error("Erreur de téléchargement :", error);

    return res.status(500).json({
      error: "Le téléchargement de cette photo a échoué.",
    });
  }
}
