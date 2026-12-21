import { Platform, Share } from "react-native"

/**
 * Hands a text file to the user: a download in the browser, the share sheet on
 * iOS and Android (where they can save it to Files, mail it, and so on).
 */
export async function saveTextFile(filename: string, contents: string, mimeType = "application/json") {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(new Blob([contents], { type: mimeType }))
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    // Revoke later, not straight away: the browser may still be reading the blob (as FileSaver.js does)
    setTimeout(() => URL.revokeObjectURL(url), 40_000)
    return
  }
  await Share.share({ title: filename, message: contents })
}
