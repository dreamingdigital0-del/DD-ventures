import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { readSession } from './_lib/auth.js'

/** Issues short-lived upload tokens for Vercel Blob. Only signed-in admins can get one. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  try {
    const json = await handleUpload({
      body: req.body as HandleUploadBody,
      request: req as any,
      onBeforeGenerateToken: async () => {
        if (!readSession(req)) throw new Error('Not signed in.')
        return {
          allowedContentTypes: ['image/webp', 'image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'],
          maximumSizeInBytes: 50 * 1024 * 1024,
          addRandomSuffix: true,
        }
      },
      onUploadCompleted: async () => {},
    })
    return res.status(200).json(json)
  } catch (e) {
    return res.status(400).json({ error: e instanceof Error ? e.message : 'Upload failed.' })
  }
}
