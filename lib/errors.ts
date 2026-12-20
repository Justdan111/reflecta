/** A user-facing message for a failed API call. */
export function apiErrorMessage(err: any, fallback: string): string {
  if (err?.response?.data?.message) return err.response.data.message
  if (err?.response) return fallback
  return "Can't reach Reflecta. Check your connection and try again."
}
