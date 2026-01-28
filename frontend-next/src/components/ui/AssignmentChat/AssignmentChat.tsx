'use client';

import { IconSend } from '@tabler/icons-react';
import React, { useEffect, useRef, useState } from 'react';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  return '';
}

interface AssignmentChatMessage {
  id: number;
  content: string;
  isUser: boolean;
}

interface AssignmentChatProps {
  onSendMessage?: (message: string) => void;
  onAdditionRequest?: (additionRequest: unknown) => void;
  onUpdateRequest?: (updateRequest: unknown) => void;
  initialMessages?: AssignmentChatMessage[];
  context?: {
    locales?: unknown[];
    files?: unknown[];
    users?: unknown[];
    assignments?: unknown[];
    projectInfo?: unknown;
  };
}

export const AssignmentChat: React.FC<AssignmentChatProps> = ({
  onSendMessage,
  onAdditionRequest,
  onUpdateRequest,
  context,
  initialMessages = [
    {
      id: 1,
      content: 'Can you help me with this translation project?',
      isUser: true,
    },
    {
      id: 2,
      content:
        'Of course! I can help you with translation tasks, terminology management, and quality assurance. What specific assistance do you need?',
      isUser: false,
    },
  ],
}) => {
  const [messages, setMessages] = useState<AssignmentChatMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [_conversationId, _setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Add CSS for loading spinner
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    const newUserMessage: AssignmentChatMessage = {
      id: Date.now(),
      content: userMessage,
      isUser: true,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Call AI backend
      const apiUrl = buildApiUrl(API_ENDPOINTS.ASSIGNMENT_CHAT);

      const projectInfoId =
        context?.projectInfo && isRecord(context.projectInfo)
          ? getString(context.projectInfo.id)
          : '';

      const requestBody = {
        message: userMessage,
        context: {
          locales: context?.locales || [],
          files: context?.files || [],
          users: context?.users || [],
          assignments: context?.assignments || [],
          project_info: context?.projectInfo || null,
        },
        conversation_history: messages
          .filter((msg) => !msg.isUser || msg.content !== userMessage) // Exclude the message we just added
          .map((msg) => ({
            role: msg.isUser ? 'user' : 'assistant',
            content: msg.content,
          })),
        project_id: projectInfoId || null,
      };

      // Log payload being sent
      console.log('📤 AI Chat payload sent:', requestBody);

      // Get authentication token
      const getToken = () => {
        try {
          const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
          const token = match ? decodeURIComponent(match[1]) : null;
          return token;
        } catch (error) {
          console.error('Error retrieving authentication token:', error);
          return null;
        }
      };

      const token = getToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(requestBody),
      });

      // Check for gateway errors first (before content-type check)
      if ([502, 503, 504].includes(response.status)) {
        const text = await response.text().catch(() => '');
        let userMessage = 'The server is temporarily unavailable. Please try again.';

        if (response.status === 504) {
          userMessage =
            'The request timed out. The server is taking too long to respond. Please try again.';
        } else if (response.status === 503) {
          userMessage = 'The service is temporarily overloaded. Please try again later.';
        } else if (response.status === 502) {
          userMessage = 'The server is temporarily unavailable. Please try again in a moment.';
        }

        console.error(`❌ AI Chat: Gateway error ${response.status}:`, text.substring(0, 200));
        throw new Error(`Gateway error ${response.status}: ${userMessage}`);
      }

      // Check content type before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error(
          '❌ AI Chat: Expected JSON but received',
          contentType || 'unknown content-type',
          'Response preview:',
          text.substring(0, 200),
        );
        throw new Error(
          `Server returned ${contentType || 'unknown content-type'} instead of JSON. Status: ${response.status}`,
        );
      }

      // Safe JSON parsing with error handling
      let resultUnknown: unknown;
      try {
        resultUnknown = await response.json();
      } catch (parseError) {
        // If JSON parsing fails, try to read as text for better error message
        const text = await response.text().catch(() => 'Unable to read response');
        console.error('❌ AI Chat: Failed to parse JSON response:', parseError);
        console.error('Response preview:', text.substring(0, 200));
        throw new Error(
          `Failed to parse JSON response. Status: ${response.status}. Response preview: ${text.substring(0, 200)}`,
        );
      }

      const result = isRecord(resultUnknown) ? resultUnknown : null;

      // Log payload received
      console.log('📥 AI Chat payload received:', result);

      if (response.ok) {
        const aiMessage: AssignmentChatMessage = {
          id: Date.now() + 1,
          content: getString(result?.message) || '',
          isUser: false,
        };

        setMessages((prev) => [...prev, aiMessage]);

        // Handle addition_request if present
        if (result?.addition_request && onAdditionRequest) {
          onAdditionRequest(result.addition_request);
        }

        // Handle update_request if present
        if (result?.update_request && onUpdateRequest) {
          onUpdateRequest(result.update_request);
        }
      } else {
        console.error('❌ AI request failed:', response.status, result);
        throw new Error(
          getString(result?.detail) ||
            getString(result?.error) ||
            `AI request failed with status ${response.status}`,
        );
      }
    } catch (error) {
      // Enhanced error logging with more details
      const errorDetails = {
        message: error instanceof Error ? error.message : String(error),
        name: error instanceof Error ? error.name : 'Unknown',
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString(),
      };

      console.error('❌ AI Chat error:', errorDetails);
      console.error('Full error object:', error);

      // Provide more specific error message to user based on error type
      let userFriendlyMessage =
        "I apologize, but I'm having trouble connecting to the AI service. Please try again.";

      if (error instanceof Error) {
        // Handle gateway errors (502, 503, 504) - extract user-friendly message
        if (error.message.includes('Gateway error')) {
          // Extract the user-friendly message after "Gateway error XXX: "
          const gatewayMessageMatch = error.message.match(/Gateway error \d+: (.+)/);
          if (gatewayMessageMatch) {
            userFriendlyMessage = gatewayMessageMatch[1];
          } else {
            // Fallback messages based on status code in error message
            if (error.message.includes('504')) {
              userFriendlyMessage =
                'The request timed out. The server is taking too long to respond. Please try again.';
            } else if (error.message.includes('503')) {
              userFriendlyMessage =
                'The service is temporarily overloaded. Please try again later.';
            } else if (error.message.includes('502')) {
              userFriendlyMessage =
                'The server is temporarily unavailable. Please try again in a moment.';
            }
          }
        } else if (error.message.includes('JSON')) {
          userFriendlyMessage =
            'I received an unexpected response from the server. Please check your connection and try again.';
        } else if (error.message.includes('status')) {
          userFriendlyMessage =
            'The server returned an error. Please check your permissions and try again.';
        } else if (
          error.message.includes('Failed to fetch') ||
          error.message.includes('NetworkError')
        ) {
          userFriendlyMessage =
            "I couldn't reach the server. Please check your internet connection and try again.";
        }
      }

      const errorMessage: AssignmentChatMessage = {
        id: Date.now() + 1,
        content: userFriendlyMessage,
        isUser: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }

    if (onSendMessage) {
      onSendMessage(userMessage);
    }
  };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--gray-3)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Messages area */}
      <div
        style={{
          flex: 1,
          padding: '16px 0',
          paddingLeft: '0',
          paddingRight: '0',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          minHeight: 0,
        }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              justifyContent: message.isUser ? 'flex-end' : 'flex-start',
              paddingLeft: '16px',
              paddingRight: '16px',
            }}
          >
            {message.isUser ? (
              <div
                style={{
                  backgroundColor: 'white',
                  color: 'var(--gray-12)',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  maxWidth: '80%',
                  fontSize: '0.875rem',
                  lineHeight: '1.4',
                }}
              >
                {message.content}
              </div>
            ) : (
              <div
                style={{
                  color: 'var(--gray-11)',
                  maxWidth: '80%',
                  fontSize: '0.875rem',
                  lineHeight: '1.4',
                }}
              >
                {message.content}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div
        style={{
          padding: '0',
          borderTop: '1px solid var(--gray-6)',
          backgroundColor: 'var(--gray-3)',
          display: 'flex',
          flexShrink: 0,
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend(e);
          }}
          style={{
            display: 'flex',
            gap: '0',
            alignItems: 'flex-end',
            width: '100%',
            margin: '0',
            padding: '0',
          }}
        >
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder='Type your message...'
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              borderRadius: '0',
              fontSize: '0.875rem',
              backgroundColor: 'var(--gray-3)',
              outline: 'none',
              resize: 'none',
              fontFamily: 'inherit',
              lineHeight: '1.4',
              minHeight: '44px',
              maxHeight: '80px',
              overflow: 'auto',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              const newHeight = Math.min(target.scrollHeight, 80);
              target.style.height = newHeight + 'px';
            }}
          />
          <button
            type='submit'
            disabled={!inputValue.trim() || isLoading}
            style={{
              padding: '12px',
              border: 'none',
              borderRadius: '0',
              backgroundColor:
                inputValue.trim() && !isLoading ? 'var(--accent-9)' : 'var(--gray-6)',
              color: 'white',
              cursor: inputValue.trim() && !isLoading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s ease',
              minHeight: '44px',
              width: '44px',
              flexShrink: 0,
            }}
          >
            {isLoading ? (
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  border: '2px solid transparent',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
            ) : (
              <IconSend size={14} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
