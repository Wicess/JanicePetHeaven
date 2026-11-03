import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Chat photos in Cloudflare R2, with the same credentials as the pet photos
 * (src/lib/storage.ts).
 *
 * A photo sent in a support chat is as private as the conversation, so it is
 * written under `private/chat/<thread>/` with a 128-bit random name, never
 * linked publicly, and only ever streamed back through the ownership-checked
 * chat routes — no URL to the object is ever handed to a browser or to ntfy.
 *
 * Caveat: the pet-photo bucket is served publicly from R2_PUBLIC_URL, so an
 * object in it is reachable by anyone who knows its exact key. The keys are
 * unguessable and never leave the server, but a dedicated bucket WITHOUT public
 * access is stronger: set R2_CHAT_BUCKET to one and chat photos go there.
 */

export const chatBucket = () => process.env.R2_CHAT_BUCKET || process.env.R2_BUCKET || "";

export const chatStorageConfigured = () =>
  Boolean(
    process.env.R2_ENDPOINT &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      chatBucket(),
  );

let client: S3Client | null = null;
const s3 = () =>
  (client ??= new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    },
  }));

export const chatKey = (threadId: string, nonce: string, ext: string) =>
  `private/chat/${threadId}/${nonce}.${ext}`;

export async function putChatObject(
  key: string,
  body: Uint8Array | Buffer,
  contentType: string,
): Promise<void> {
  await s3().send(
    new PutObjectCommand({
      Bucket: chatBucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, no-store",
    }),
  );
}

/** The object as a web stream, or null when it is missing. */
export async function getChatObject(
  key: string,
): Promise<{ body: ReadableStream; contentType: string | undefined } | null> {
  try {
    const out = await s3().send(new GetObjectCommand({ Bucket: chatBucket(), Key: key }));
    if (!out.Body) return null;
    return { body: out.Body.transformToWebStream(), contentType: out.ContentType };
  } catch {
    return null;
  }
}

export async function deleteChatObject(key: string): Promise<void> {
  await s3().send(new DeleteObjectCommand({ Bucket: chatBucket(), Key: key }));
}
