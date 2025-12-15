import { google } from "googleapis";
import { Readable } from "stream";

/**
 * Save article analysis results to Google Drive
 * Creates folder structure: SimplifyAI/{userId}/session_timestamp/
 */
export async function saveToGoogleDrive(
  accessToken: string,
  userId: string,
  data: {
    originalText: string;
    simplifiedText: string;
    images: string[];
    tamilText?: string;
    hindiText?: string;
  }
): Promise<string> {
  console.log("[GoogleDrive] Starting save process...");
  console.log("[GoogleDrive] User ID:", userId);
  
  // Initialize OAuth2 client with access token
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  
  // Initialize Google Drive API with authenticated client
  const drive = google.drive({
    version: "v3",
    auth: oauth2Client,
  });

  // Generate session timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const sessionFolder = `session_${timestamp}`;

  try {
    // Test API access first
    console.log("[GoogleDrive] Testing Drive API access...");
    try {
      const testResponse = await drive.files.list({ pageSize: 1 });
      console.log("[GoogleDrive] ✓ Drive API access confirmed");
    } catch (testError) {
      console.error("[GoogleDrive] ✗ Drive API access failed:", testError);
      throw new Error(`Drive API access denied. Please sign out and sign in again to grant Drive permissions. Error: ${testError instanceof Error ? testError.message : 'Unknown'}`);
    }
    
    // 1. Find or create SimplifyAI folder
    const simplifyAIFolderId = await findOrCreateFolder(drive, "SimplifyAI", "root");
    console.log("[GoogleDrive] SimplifyAI folder ID:", simplifyAIFolderId);

    // 2. Find or create user folder
    const userFolderId = await findOrCreateFolder(drive, userId, simplifyAIFolderId);
    console.log("[GoogleDrive] User folder ID:", userFolderId);

    // 3. Create session folder
    const sessionFolderId = await findOrCreateFolder(drive, sessionFolder, userFolderId);
    console.log("[GoogleDrive] Session folder created:", sessionFolderId);
    
    // Make the session folder shareable (anyone with link can view)
    await makeFileShareable(drive, sessionFolderId);
    console.log("[GoogleDrive] Folder made shareable");

    // 4. Upload original text
    await uploadTextFile(
      drive,
      "original.txt",
      data.originalText,
      sessionFolderId
    );
    console.log("[GoogleDrive] Original text saved");

    // 5. Upload simplified text
    await uploadTextFile(
      drive,
      "simplified.txt",
      data.simplifiedText,
      sessionFolderId
    );
    console.log("[GoogleDrive] Simplified text saved");

    // 6. Upload Tamil translation (if available)
    if (data.tamilText) {
      await uploadTextFile(
        drive,
        "simplified_tamil.txt",
        data.tamilText,
        sessionFolderId
      );
      console.log("[GoogleDrive] Tamil translation saved");
    }

    // 7. Upload Hindi translation (if available)
    if (data.hindiText) {
      await uploadTextFile(
        drive,
        "simplified_hindi.txt",
        data.hindiText,
        sessionFolderId
      );
      console.log("[GoogleDrive] Hindi translation saved");
    }

    // 8. Upload images (if any)
    if (data.images && data.images.length > 0) {
      console.log(`[GoogleDrive] Received ${data.images.length} image(s) to upload`);
      console.log(`[GoogleDrive] Image URLs:`, data.images);
      
      for (let i = 0; i < data.images.length; i++) {
        try {
          const imageUrl = data.images[i];
          console.log(`\n[GoogleDrive] ===== Uploading Image ${i + 1}/${data.images.length} =====`);
          console.log(`[GoogleDrive] URL: ${imageUrl}`);
          
          // Fetch the image from the URL
          console.log(`[GoogleDrive] Fetching image...`);
          const imageResponse = await fetch(imageUrl);
          
          console.log(`[GoogleDrive] Fetch response status: ${imageResponse.status} ${imageResponse.statusText}`);
          console.log(`[GoogleDrive] Content-Type: ${imageResponse.headers.get('content-type')}`);
          
          if (!imageResponse.ok) {
            throw new Error(`Failed to fetch image: ${imageResponse.status} ${imageResponse.statusText}`);
          }
          
          const imageArrayBuffer = await imageResponse.arrayBuffer();
          const imageBuffer = Buffer.from(imageArrayBuffer);
          
          console.log(`[GoogleDrive] Image fetched successfully, size: ${imageBuffer.length} bytes`);
          
          if (imageBuffer.length === 0) {
            throw new Error('Image buffer is empty');
          }
          
          // Convert buffer to stream using Readable
          const imageStream = Readable.from(imageBuffer);
          
          console.log(`[GoogleDrive] Uploading to Google Drive...`);
          
          // Upload to Drive
          const uploadResult = await drive.files.create({
            requestBody: {
              name: `visual_explanation_${i + 1}.png`,
              parents: [sessionFolderId],
              mimeType: 'image/png',
            },
            media: {
              mimeType: 'image/png',
              body: imageStream,
            },
            fields: 'id,name,webViewLink,size',
          });
          
          console.log(`[GoogleDrive] \u2713 Image ${i + 1} uploaded successfully!`);
          console.log(`[GoogleDrive]   File ID: ${uploadResult.data.id}`);
          console.log(`[GoogleDrive]   File Name: ${uploadResult.data.name}`);
          console.log(`[GoogleDrive]   File Size: ${uploadResult.data.size} bytes`);
          console.log(`[GoogleDrive] ==========================================\n`);
          
        } catch (imgError) {
          console.error(`\n[GoogleDrive] \u2717 FAILED to upload image ${i + 1}`);
          console.error(`[GoogleDrive] Error type:`, imgError instanceof Error ? imgError.constructor.name : typeof imgError);
          console.error(`[GoogleDrive] Error message:`, imgError instanceof Error ? imgError.message : String(imgError));
          console.error(`[GoogleDrive] Full error:`, imgError);
          console.error(`[GoogleDrive] ==========================================\n`);
        }
      }
      console.log(`[GoogleDrive] Finished processing all images\n`);
    } else {
      console.log("[GoogleDrive] No images to upload (images array is empty or undefined)");
    }

    // Return the Google Drive folder path
    const folderUrl = `https://drive.google.com/drive/folders/${sessionFolderId}`;
    return folderUrl;
  } catch (error) {
    console.error("[GoogleDrive] Save error:", error);
    throw new Error(
      `Failed to save to Google Drive: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Make a file or folder shareable (anyone with link can view)
 */
async function makeFileShareable(drive: any, fileId: string): Promise<void> {
  try {
    await drive.permissions.create({
      fileId: fileId,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });
    console.log("[GoogleDrive] File made publicly shareable:", fileId);
  } catch (error) {
    console.error("[GoogleDrive] Error making file shareable:", error);
    // Don't throw - continue even if sharing fails
  }
}

/**
 * Find or create a folder in Google Drive
 */
async function findOrCreateFolder(
  drive: any,
  folderName: string,
  parentId: string
): Promise<string> {
  try {
    // Search for existing folder
    const response = await drive.files.list({
      q: `name='${folderName}' and '${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: "files(id, name)",
      spaces: "drive",
    });

    if (response.data.files && response.data.files.length > 0) {
      // Folder exists
      return response.data.files[0].id;
    }

    // Create new folder
    const fileMetadata = {
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
      parents: [parentId],
    };

    const folder = await drive.files.create({
      requestBody: fileMetadata,
      fields: "id",
    });

    return folder.data.id;
  } catch (error) {
    console.error("[GoogleDrive] Folder creation error:", error);
    throw error;
  }
}

/**
 * Upload a text file to Google Drive
 */
async function uploadTextFile(
  drive: any,
  fileName: string,
  content: string,
  folderId: string
): Promise<void> {
  try {
    const fileMetadata = {
      name: fileName,
      parents: [folderId],
    };

    const media = {
      mimeType: "text/plain",
      body: content,
    };

    await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: "id",
    });
  } catch (error) {
    console.error(`[GoogleDrive] File upload error (${fileName}):`, error);
    throw error;
  }
}

/**
 * Upload an image file to Google Drive
 * TODO: Implement when image generation is ready
 */
async function uploadImageFile(
  drive: any,
  fileName: string,
  imageData: string,
  folderId: string
): Promise<void> {
  const buffer = Buffer.from(imageData, "base64");

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const media = {
    mimeType: "image/png",
    body: buffer,
  };

  await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: "id",
  });
}
