import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

// Global storage for in-memory database when MongoDB is not available
let inMemoryDB: Map<string, any> = new Map()

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose as any

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

export async function connectDB() {
  // If MongoDB URI is not configured, use in-memory storage
  if (!MONGODB_URI) {
    console.log('[v0] MongoDB not configured, using in-memory storage')
    return { isMemory: true }
  }

  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        return mongoose
      })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}

// In-memory database helpers
export const getMemoryDB = () => inMemoryDB
export const setMemoryData = (key: string, value: any) => {
  inMemoryDB.set(key, value)
}
export const getMemoryData = (key: string) => {
  return inMemoryDB.get(key)
}
