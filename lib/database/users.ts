import bcrypt from 'bcrypt'

interface User {
  id: string
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  createdAt: Date
}

// In-memory user storage
const users: Map<string, User> = new Map()
let userCounter = 0

export async function createUser(
  email: string,
  password: string,
  firstName: string = '',
  lastName: string = ''
): Promise<User> {
  // Check if user already exists
  const existing = Array.from(users.values()).find(u => u.email === email)
  if (existing) {
    throw new Error('Email already registered')
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10)

  const user: User = {
    id: `user_${++userCounter}`,
    email,
    passwordHash,
    firstName,
    lastName,
    createdAt: new Date(),
  }

  users.set(user.id, user)
  return user
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const user = Array.from(users.values()).find(u => u.email === email)
  return user || null
}

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash)
}

export async function getUserById(id: string): Promise<User | null> {
  return users.get(id) || null
}
