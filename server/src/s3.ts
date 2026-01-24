import { env } from './env.js'

export async function uploadCsvToObjectStorage(params: {
  key: string
  csvContent: string | Uint8Array
  contentType?: string
}): Promise<string> {
  if (!env.AWS_S3_BUCKET) {
    throw new Error('S3 is not configured. Please set AWS_* environment variables.')
  }

  const AWS = await import('aws-sdk')
  const s3 = new AWS.S3({
    region: env.AWS_REGION || 'us-east-1',
    accessKeyId: env.AWS_ACCESS_KEY_ID || undefined,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY || undefined
  })

  await s3
    .putObject({
      Bucket: env.AWS_S3_BUCKET,
      Key: params.key,
      Body: params.csvContent,
      ContentType: params.contentType ?? 'text/csv; charset=utf-8',
      ACL: 'public-read'
    })
    .promise()

  if (env.AWS_S3_PUBLIC_URL) {
    return `${env.AWS_S3_PUBLIC_URL.replace(/\/$/, '')}/${params.key}`
  }
  const region = env.AWS_REGION || 'us-east-1'
  return `https://${env.AWS_S3_BUCKET}.s3.${region}.amazonaws.com/${params.key}`
}

