'use client';

import { useState, useEffect } from 'react';
import { Interview, ParticipantEvent } from '@/types/projects';
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage';

export function useInterviews(projectId: string) {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  
  useEffect(() => {
    const allInterviews = getStoredData<Interview[]>(STORAGE_KEYS.INTERVIEWS, []);
    const projectInterviews = allInterviews.filter(i => i.projectId === projectId);
    // Ensure all interviews have history arrays
    const normalized = projectInterviews.map(i => ({
      ...i,
      history: i.history || [],
    }));
    setInterviews(normalized);
  }, [projectId]);
  
  const createInterview = (participantId: string, guideId: string, scheduledDate?: string) => {
    const allInterviews = getStoredData<Interview[]>(STORAGE_KEYS.INTERVIEWS, []);
    const now = new Date().toISOString();
    
    const newInterview: Interview = {
      id: crypto.randomUUID(),
      projectId,
      participantId,
      guideId,
      responses: {},
      status: scheduledDate ? 'scheduled' : 'in_progress',
      scheduledDate,
      history: [],
      createdAt: now,
      updatedAt: now,
    };
    
    const updated = [...allInterviews, newInterview];
    setStoredData(STORAGE_KEYS.INTERVIEWS, updated);
    setInterviews([...interviews, newInterview]);
    return newInterview;
  };
  
  const updateInterview = (id: string, updates: Partial<Interview>) => {
    const allInterviews = getStoredData<Interview[]>(STORAGE_KEYS.INTERVIEWS, []);
    const updated = allInterviews.map(i => {
      if (i.id === id) {
        const updatedI = { 
          ...i, 
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        updatedI.history = updatedI.history || [];
        return updatedI;
      }
      return i;
    });
    setStoredData(STORAGE_KEYS.INTERVIEWS, updated);
    setInterviews(updated.filter(i => i.projectId === projectId));
  };
  
  const addInterviewEvent = (interviewId: string, event: ParticipantEvent) => {
    const allInterviews = getStoredData<Interview[]>(STORAGE_KEYS.INTERVIEWS, []);
    const updated = allInterviews.map(i => {
      if (i.id === interviewId) {
        return {
          ...i,
          history: [...(i.history || []), event],
          updatedAt: new Date().toISOString(),
        };
      }
      return i;
    });
    setStoredData(STORAGE_KEYS.INTERVIEWS, updated);
    setInterviews(updated.filter(i => i.projectId === projectId));
  };
  
  const getInterviewByParticipant = (participantId: string) => {
    return interviews.find(i => i.participantId === participantId);
  };
  
  return {
    interviews,
    createInterview,
    updateInterview,
    addInterviewEvent,
    getInterviewByParticipant,
  };
}
