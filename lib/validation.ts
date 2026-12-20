// Mirrors the backend's rules so problems show up while typing, not after submitting.

export function emailError(email: string): string | undefined {
  const e = email.trim()
  if (!e) return "Enter your email"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return "Enter a valid email address"
}

export function newPasswordError(password: string): string | undefined {
  if (password.length < 8) return "Use at least 8 characters"
  if (password.length > 72) return "Use 72 characters or fewer"
}
