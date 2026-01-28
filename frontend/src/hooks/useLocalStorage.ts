import { useState, useEffect } from 'react'
import { getStoredData, setStoredData } from '@/lib/storage'

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => getStoredData(key, defaultValue))
  
  useEffect(() => {
    setStoredData(key, value)
  }, [key, value])
  
  return [value, setValue] as const
}
