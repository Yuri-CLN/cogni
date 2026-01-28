/**
 * Truncate a filename to show first and last parts
 * @param filename - Full filename
 * @param maxLength - Maximum total length (default: 100)
 * @param headLength - Length of start part (default: 50)
 * @param tailLength - Length of end part (default: 50)
 * @returns Truncated filename
 */
export function truncateFilename(
  filename: string,
  maxLength: number = 30,
  headLength: number = 15,
  tailLength: number = 12
): string {
  if (!filename || filename.length <= maxLength) {
    return filename
  }

  const head = filename.substring(0, headLength)
  const tail = filename.substring(filename.length - tailLength)
  
  return `${head}...${tail}`
}


