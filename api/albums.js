
const FOLDER_ID = "14v0rqmNf80V1eFnU_9N4Soq18wqF5iJx";

async function recupererFichiers(parentId, apiKey, type) {
  let fichiers = [];
  let pageToken = null;

  do {
    const conditions =
      type === "folders"
        ? `mimeType = 'application/vnd.google-apps.folder'`
        : `(mimeType contains 'image/' or mimeType contains 'video/')`;

    const params = new URLSearchParams({
      q: `'${parentId}' in parents and trashed = false and ${conditions}`,
      fields:
        "nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,webViewLink,thumbnailLink,size)",
      pageSize: "1000",
      orderBy: type === "folders" ? "name" : "createdTime desc",
      key: apiKey,
    });

    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params}`
    );

    if (!response.ok) {
      throw new Error(`Google Drive API : erreur ${response.status}`);
    }

    const data = await response.json();

    fichiers = fichiers.concat(data.files || []);
    pageToken = data.nextPageToken || null;
  } while (pageToken);

  return fichiers;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "Méthode non autorisée.",
    });
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      error: "La clé API Google Drive n'est pas configurée.",
    });
  }

  try {
    // 1. Récupérer tous les albums (sous-dossiers)
    const dossiers = await recupererFichiers(
      FOLDER_ID,
      apiKey,
      "folders"
    );

    // 2. Récupérer les photos et vidéos de chaque album
    const albums = await Promise.all(
      dossiers.map(async (dossier) => {
        const fichiers = await recupererFichiers(
          dossier.id,
          apiKey,
          "media"
        );

        const medias = fichiers.map((file) => ({
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          createdTime: file.createdTime,
          modifiedTime: file.modifiedTime,
          size: file.size || null,
          thumbnailUrl:
            file.thumbnailLink ||
            `https://drive.google.com/thumbnail?id=${file.id}&sz=w1200`,
          viewUrl: file.webViewLink || null,
        }));

        return {
          id: dossier.id,
          name: dossier.name,
          total: medias.length,
          medias,
        };
      })
    );

    const totalMedias = albums.reduce(
      (total, album) => total + album.total,
      0
    );

    return res.status(200).json({
      success: true,
      totalAlbums: albums.length,
      totalMedias,
      albums,
    });
  } catch (error) {
    console.error("Erreur récupération des albums :", error);

    return res.status(500).json({
      success: false,
      error: "Impossible de récupérer les albums Google Drive.",
    });
  }
}
