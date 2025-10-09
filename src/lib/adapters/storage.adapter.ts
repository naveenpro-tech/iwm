/**
 * Storage Adapter Interface
 * 
 * This file defines a cloud-agnostic interface for file storage operations.
 * You can swap between Vercel Blob, Supabase Storage, AWS S3, Cloudflare R2, or local filesystem
 * without changing application code.
 * 
 * WHY THIS EXISTS (ELI5):
 * Imagine you have photos you want to store. You could put them in:
 * - A photo album (local storage)
 * - Google Photos (cloud storage)
 * - Dropbox (another cloud storage)
 * 
 * This adapter is like a universal photo organizer that works with ANY storage system.
 * You just say "save this photo" and it handles the details!
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/**
 * File upload options
 */
export interface UploadOptions {
  contentType?: string
  cacheControl?: string
  metadata?: Record<string, string>
  public?: boolean
}

/**
 * File information
 */
export interface FileInfo {
  url: string
  path: string
  size: number
  contentType: string
  uploadedAt: Date
}

/**
 * Upload result
 */
export interface UploadResult {
  data: FileInfo | null
  error: Error | null
}

/**
 * Storage Adapter Interface
 * All storage implementations must follow this contract
 */
export interface StorageAdapter {
  // File operations
  upload(file: File | Buffer, path: string, options?: UploadOptions): Promise<UploadResult>
  download(path: string): Promise<{ data: Buffer | null; error: Error | null }>
  delete(path: string): Promise<{ success: boolean; error: Error | null }>
  getPublicUrl(path: string): string
  
  // Bucket/Container operations
  listFiles(prefix?: string): Promise<{ data: FileInfo[] | null; error: Error | null }>
  createBucket(name: string): Promise<{ success: boolean; error: Error | null }>
  deleteBucket(name: string): Promise<{ success: boolean; error: Error | null }>
}

// ============================================================================
// VERCEL BLOB IMPLEMENTATION
// ============================================================================

/**
 * Vercel Blob Storage Adapter
 */
export class VercelBlobStorageAdapter implements StorageAdapter {
  private token: string

  constructor(token: string) {
    this.token = token
  }

  async upload(file: File | Buffer, path: string, options?: UploadOptions): Promise<UploadResult> {
    try {
      // Use @vercel/blob package
      const { put } = await import('@vercel/blob')
      
      const blob = await put(path, file, {
        access: options?.public ? 'public' : 'private',
        token: this.token,
        contentType: options?.contentType,
        cacheControlMaxAge: options?.cacheControl ? parseInt(options.cacheControl) : undefined,
      })

      return {
        data: {
          url: blob.url,
          path: path,
          size: blob.size,
          contentType: blob.contentType || 'application/octet-stream',
          uploadedAt: new Date(blob.uploadedAt),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async download(path: string): Promise<{ data: Buffer | null; error: Error | null }> {
    try {
      const url = this.getPublicUrl(path)
      const response = await fetch(url)
      const arrayBuffer = await response.arrayBuffer()
      return { data: Buffer.from(arrayBuffer), error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async delete(path: string): Promise<{ success: boolean; error: Error | null }> {
    try {
      const { del } = await import('@vercel/blob')
      await del(path, { token: this.token })
      return { success: true, error: null }
    } catch (error) {
      return { success: false, error: error as Error }
    }
  }

  getPublicUrl(path: string): string {
    return `https://blob.vercel-storage.com/${path}`
  }

  async listFiles(prefix?: string): Promise<{ data: FileInfo[] | null; error: Error | null }> {
    try {
      const { list } = await import('@vercel/blob')
      const { blobs } = await list({ prefix, token: this.token })
      
      const files: FileInfo[] = blobs.map(blob => ({
        url: blob.url,
        path: blob.pathname,
        size: blob.size,
        contentType: blob.contentType || 'application/octet-stream',
        uploadedAt: new Date(blob.uploadedAt),
      }))

      return { data: files, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async createBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    // Vercel Blob doesn't have explicit bucket creation
    return { success: true, error: null }
  }

  async deleteBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    // Vercel Blob doesn't have explicit bucket deletion
    return { success: true, error: null }
  }
}

// ============================================================================
// SUPABASE STORAGE IMPLEMENTATION
// ============================================================================

/**
 * Supabase Storage Adapter
 */
export class SupabaseStorageAdapter implements StorageAdapter {
  private client: any
  private bucket: string

  constructor(supabaseUrl: string, supabaseKey: string, bucket: string = 'uploads') {
    // Initialize Supabase client
    this.bucket = bucket
  }

  async upload(file: File | Buffer, path: string, options?: UploadOptions): Promise<UploadResult> {
    try {
      const { data, error } = await this.client.storage
        .from(this.bucket)
        .upload(path, file, {
          contentType: options?.contentType,
          cacheControl: options?.cacheControl,
          upsert: true,
        })

      if (error) throw error

      const publicUrl = this.getPublicUrl(path)

      return {
        data: {
          url: publicUrl,
          path: data.path,
          size: 0, // Supabase doesn't return size on upload
          contentType: options?.contentType || 'application/octet-stream',
          uploadedAt: new Date(),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async download(path: string): Promise<{ data: Buffer | null; error: Error | null }> {
    try {
      const { data, error } = await this.client.storage
        .from(this.bucket)
        .download(path)

      if (error) throw error

      const arrayBuffer = await data.arrayBuffer()
      return { data: Buffer.from(arrayBuffer), error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async delete(path: string): Promise<{ success: boolean; error: Error | null }> {
    try {
      const { error } = await this.client.storage
        .from(this.bucket)
        .remove([path])

      return { success: !error, error }
    } catch (error) {
      return { success: false, error: error as Error }
    }
  }

  getPublicUrl(path: string): string {
    const { data } = this.client.storage
      .from(this.bucket)
      .getPublicUrl(path)
    
    return data.publicUrl
  }

  async listFiles(prefix?: string): Promise<{ data: FileInfo[] | null; error: Error | null }> {
    try {
      const { data, error } = await this.client.storage
        .from(this.bucket)
        .list(prefix)

      if (error) throw error

      const files: FileInfo[] = data.map((file: any) => ({
        url: this.getPublicUrl(file.name),
        path: file.name,
        size: file.metadata?.size || 0,
        contentType: file.metadata?.mimetype || 'application/octet-stream',
        uploadedAt: new Date(file.created_at),
      }))

      return { data: files, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async createBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    try {
      const { error } = await this.client.storage.createBucket(name, {
        public: true,
      })
      return { success: !error, error }
    } catch (error) {
      return { success: false, error: error as Error }
    }
  }

  async deleteBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    try {
      const { error } = await this.client.storage.deleteBucket(name)
      return { success: !error, error }
    } catch (error) {
      return { success: false, error: error as Error }
    }
  }
}

// ============================================================================
// AWS S3 IMPLEMENTATION (for self-hosted)
// ============================================================================

/**
 * AWS S3 Storage Adapter (also works with S3-compatible services like MinIO, Cloudflare R2)
 */
export class S3StorageAdapter implements StorageAdapter {
  private bucket: string
  private region: string
  private endpoint?: string

  constructor(bucket: string, region: string, endpoint?: string) {
    this.bucket = bucket
    this.region = region
    this.endpoint = endpoint
  }

  async upload(file: File | Buffer, path: string, options?: UploadOptions): Promise<UploadResult> {
    // Implementation using AWS SDK v3
    throw new Error('S3 adapter not yet implemented')
  }

  async download(path: string): Promise<{ data: Buffer | null; error: Error | null }> {
    throw new Error('S3 adapter not yet implemented')
  }

  async delete(path: string): Promise<{ success: boolean; error: Error | null }> {
    throw new Error('S3 adapter not yet implemented')
  }

  getPublicUrl(path: string): string {
    if (this.endpoint) {
      return `${this.endpoint}/${this.bucket}/${path}`
    }
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${path}`
  }

  async listFiles(prefix?: string): Promise<{ data: FileInfo[] | null; error: Error | null }> {
    throw new Error('S3 adapter not yet implemented')
  }

  async createBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    throw new Error('S3 adapter not yet implemented')
  }

  async deleteBucket(name: string): Promise<{ success: boolean; error: Error | null }> {
    throw new Error('S3 adapter not yet implemented')
  }
}

// ============================================================================
// FACTORY FUNCTION
// ============================================================================

/**
 * Create a storage adapter based on environment configuration
 */
export function createStorageAdapter(): StorageAdapter {
  const storageType = process.env.STORAGE_TYPE || 'vercel-blob'

  switch (storageType) {
    case 'vercel-blob':
      return new VercelBlobStorageAdapter(process.env.BLOB_READ_WRITE_TOKEN!)
    
    case 'supabase':
      return new SupabaseStorageAdapter(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_ANON_KEY!,
        process.env.SUPABASE_STORAGE_BUCKET || 'uploads'
      )
    
    case 's3':
      return new S3StorageAdapter(
        process.env.S3_BUCKET!,
        process.env.S3_REGION!,
        process.env.S3_ENDPOINT
      )
    
    default:
      throw new Error(`Unsupported storage type: ${storageType}`)
  }
}

