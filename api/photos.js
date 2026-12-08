
const FOLDER_ID = "14v0rqmNf80V1eFnU_9N4Soq18wqF5iJx";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Méthode non autorisée",
    });
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "La clé API Google Drive n'est pas configurée.",
    });
  }

  try {
    let files = [];
    let pageToken = null;

    do {
      const params = new URLSearchParams({
        q: `'${FOLDER_ID}' in parents and trashed = false and mimeType contains 'image/'`,
        fields: "nextPageToken,files(id,name,mimeType,createdTime,webViewLink)",
        pageSize: "1000",
        orderBy: "createdTime desc",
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

      files = files.concat(data.files || []);
      pageToken = data.nextPageToken || null;
    } while (pageToken);

    const photos = files.map((file) => ({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      createdTime: file.createdTime,
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${file.id}&sz=w1200`,
      viewUrl: file.webViewLink,
    }));

    return res.status(200).json({
      success: true,
      total: photos.length,
      photos,
    });
  } catch (error) {
    console.error("Erreur Google Drive :", error);

    return res.status(500).json({
      success: false,
      error: "Impossible de récupérer les photos Google Drive.",
    });
  }
}
