import { useState, useEffect } from 'react'
import { Participant } from '@/types'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'

export function useParticipants(projectId: string) {
  const [participants, setParticipants] = useState<Participant[]>([])
  
  useEffect(() => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const projectParticipants = allParticipants.filter(p => p.projectId === projectId)
    setParticipants(projectParticipants)
  }, [projectId])
  
  const addParticipant = (demographics: Record<string, any>) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const projectParticipants = allParticipants.filter(p => p.projectId === projectId)
    const nextNum = projectParticipants.length + 1
    const codedId = `SUBJ-${nextNum.toString().padStart(3, '0')}`
    
    const newParticipant: Participant = {
      id: crypto.randomUUID(),
      projectId,
      codedId,
      demographics,
      status: 'draft',
      createdAt: new Date().toISOString(),
    }
    
    const updated = [...allParticipants, newParticipant]
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants([...participants, newParticipant])
    return newParticipant
  }
  
  const updateParticipant = (id: string, updates: Partial<Participant>) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const updated = allParticipants.map(p => 
      p.id === id ? { ...p, ...updates } : p
    )
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants(updated.filter(p => p.projectId === projectId))
  }
  
  const deleteParticipant = (id: string) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const updated = allParticipants.filter(p => p.id !== id)
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants(participants.filter(p => p.id !== id))
  }
  
  return {
    participants,
    addParticipant,
    updateParticipant,
    deleteParticipant,
  }
}
