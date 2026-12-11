import * as archiver from "archiver";
import { Readable } from "node:stream";

const FOLDER_ID = "14v0rqmNf80V1eFnU_9N4Soq18wqF5iJx";

async function appelerDrive(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Google Drive : erreur ${response.status}`);
  }

  return response.json();
}

async function recupererMedias(albumId, apiKey) {
  let fichiers = [];
  let pageToken = null;

  do {
    const params = new URLSearchParams({
      q: `'${albumId}' in parents and trashed = false and (mimeType contains 'image/' or mimeType contains 'video/')`,
      fields: "nextPageToken,files(id,name,mimeType)",
      pageSize: "1000",
      key: apiKey,
    });

    if (pageToken) params.set("pageToken", pageToken);

    const data = await appelerDrive(
      `https://www.googleapis.com/drive/v3/files?${params}`,
    );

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
  const albumId = req.query.id;

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      error: "La clé API Google Drive n'est pas configurée.",
    });
  }

  if (!albumId || !/^[a-zA-Z0-9_-]+$/.test(albumId)) {
    return res.status(400).json({
      success: false,
      error: "Identifiant d'album invalide.",
    });
  }

  try {
    // Vérifier l'existence et le type du dossier
    const albumUrl = new URL(
      `https://www.googleapis.com/drive/v3/files/${albumId}`,
    );

    albumUrl.searchParams.set("fields", "id,name,mimeType,parents");
    albumUrl.searchParams.set("key", apiKey);

    const album = await appelerDrive(albumUrl);

    if (album.mimeType !== "application/vnd.google-apps.folder") {
      return res.status(400).json({
        success: false,
        error: "Cet identifiant ne correspond pas à un album.",
      });
    }

    // Vérifier que l'album figure parmi les sous-dossiers principaux
    const dossiersParams = new URLSearchParams({
      q: `'${FOLDER_ID}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
      fields: "files(id)",
      pageSize: "1000",
      key: apiKey,
    });

    const dossiersResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files?${dossiersParams}`,
    );

    if (!dossiersResponse.ok) {
      throw new Error(
        "Impossible de vérifier les albums du dossier principal.",
      );
    }

    const dossiersData = await dossiersResponse.json();

    const albumExiste = (dossiersData.files || []).some(
      (dossier) => dossier.id === albumId,
    );

    if (!albumExiste) {
      return res.status(403).json({
        success: false,
        error: "Cet album n'appartient pas au dossier des galeries.",
      });
    }

    const medias = await recupererMedias(albumId, apiKey);

    if (!medias.length) {
      return res.status(404).json({
        success: false,
        error: "Cet album ne contient aucun média.",
      });
    }

    const nomAlbum = album.name.replace(/[<>:"/\\|?*]/g, "_").trim();

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="album-${albumId}.zip"; filename*=UTF-8''${encodeURIComponent(nomAlbum)}.zip`,
    );

    const archive = new archiver.ZipArchive({
      zlib: { level: 0 },
    });

    archive.on("warning", (error) => {
      console.warn("Avertissement ZIP :", error);
    });

    archive.on("error", (error) => {
      console.error("Erreur ZIP :", error);
      res.destroy(error);
    });

    res.on("close", () => {
      if (!res.writableEnded) {
        archive.abort();
      }
    });

    archive.pipe(res);

    // Ajouter les médias progressivement, à mesure que le ZIP les demande
    for (const media of medias) {
      async function* lireMedia() {
        const mediaUrl = new URL(
          `https://www.googleapis.com/drive/v3/files/${media.id}`,
        );

        mediaUrl.searchParams.set("alt", "media");
        mediaUrl.searchParams.set("key", apiKey);

        const response = await fetch(mediaUrl);

        if (!response.ok || !response.body) {
          throw new Error(`Impossible de récupérer : ${media.name}`);
        }

        const stream = Readable.fromWeb(response.body);

        for await (const morceau of stream) {
          yield morceau;
        }
      }

      archive.append(Readable.from(lireMedia()), {
        name: media.name.replace(/[\\/]/g, "_"),
      });
    }

    await archive.finalize();
  } catch (error) {
    console.error("Erreur téléchargement album :", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: "Impossible de créer le ZIP de cet album.",
      });
    }

    res.destroy(error);
  }
}
