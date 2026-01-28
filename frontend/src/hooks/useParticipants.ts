import { useState, useEffect } from 'react'
import { Participant, ParticipantEvent, ParticipantComment } from '@/types'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'

export function useParticipants(projectId: string) {
  const [participants, setParticipants] = useState<Participant[]>([])
  
  useEffect(() => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const projectParticipants = allParticipants.filter(p => p.projectId === projectId)
    // Ensure all participants have history and comments arrays
    const normalized = projectParticipants.map(p => ({
      ...p,
      history: p.history || [],
      comments: p.comments || [],
    }))
    setParticipants(normalized)
  }, [projectId])
  
  const addParticipant = (demographics: Record<string, any>, isSynthetic: boolean = false) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const projectParticipants = allParticipants.filter(p => p.projectId === projectId)
    const nextNum = projectParticipants.length + 1
    const codedId = `SUBJ-${nextNum.toString().padStart(3, '0')}`
    const now = new Date().toISOString()
    
    const enteredEvent: ParticipantEvent = {
      id: crypto.randomUUID(),
      type: 'entered',
      timestamp: now,
    }
    
    const newParticipant: Participant = {
      id: crypto.randomUUID(),
      projectId,
      codedId,
      demographics,
      status: 'draft',
      createdAt: now,
      history: [enteredEvent],
      comments: [],
      isSynthetic,
    }
    
    const updated = [...allParticipants, newParticipant]
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants([...participants, newParticipant])
    return newParticipant
  }
  
  const updateParticipant = (id: string, updates: Partial<Participant>) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const updated = allParticipants.map(p => {
      if (p.id === id) {
        const updatedP = { ...p, ...updates }
        // Ensure history and comments exist
        updatedP.history = updatedP.history || []
        updatedP.comments = updatedP.comments || []
        return updatedP
      }
      return p
    })
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants(updated.filter(p => p.projectId === projectId))
  }
  
  const addParticipantEvent = (participantId: string, event: ParticipantEvent) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const updated = allParticipants.map(p => {
      if (p.id === participantId) {
        return {
          ...p,
          history: [...(p.history || []), event],
        }
      }
      return p
    })
    setStoredData(STORAGE_KEYS.PARTICIPANTS, updated)
    setParticipants(updated.filter(p => p.projectId === projectId))
  }
  
  const addParticipantComment = (participantId: string, comment: ParticipantComment) => {
    const allParticipants = getStoredData<Participant[]>(STORAGE_KEYS.PARTICIPANTS, [])
    const updated = allParticipants.map(p => {
      if (p.id === participantId) {
        return {
          ...p,
          comments: [...(p.comments || []), comment],
        }
      }
      return p
    })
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
    addParticipantEvent,
    addParticipantComment,
  }
}
