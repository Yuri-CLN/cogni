'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  IconArrowLeft,
  IconArrowRight,
  IconDownload,
  IconRotate2,
  IconSend,
  IconUpload,
} from '@tabler/icons-react';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';

import { BidSteps } from '@/app/bid-request/_components/BidSteps';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CliniphaiLogo,
  Container,
  Flex,
  Kbd,
  ScrollArea,
  TextArea,
  Tooltip,
} from '@/components/ui';
import { getRouteLabel } from '@/constants/routeLabels';
import { ROUTES } from '@/constants/routes';
import { toast } from '@/hooks/use-toast';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { fileManager } from '@/services/fileManager';
import { sendBidRequestChatMessageFn } from '@/services/queriesFn/bidRequestFn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectBidHeader, selectBidState } from '@/store/selectors/bidSelectors';
import {
  resetBidState,
  setBidHeader,
  setFiles,
  setPlaceholders,
  setProjectInformation,
  setTargetLanguages,
  setTimelineSettings,
} from '@/store/slices/bidSlice';
import { normalizeTimelineSettings } from '@/app/bid-request/_utils/normalizeTimelineSettings';
import type {
  IBidPlaceholderDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
} from '@/types/bidTypes';
import { useApiMutation } from '@/utils/reactQueryUtils';
import { useBidAccessMode } from '@/app/bid-request/_hooks/useBidAccessMode';

const BidRequestLayout = ({
  children,
}: Readonly<{
  children: ReactNode;
}>) => {
  useRouteGuard(ROUTES.BID_REQUEST);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const bidState = useAppSelector(selectBidState);
  const bidHeader = useAppSelector(selectBidHeader);
  const bidAccessMode = useBidAccessMode();
  const isPmAccess = bidAccessMode === 'pm';

  const {
    bidId,
    bidSubject,
    files,
    placeholders,
    targetLanguages,
    timelineSettings,
    projectInformation,
    managingOrganization,
    clientOrganization,
  } = bidState;
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<
    Array<{ role: 'user' | 'assistant'; content: string }>
  >([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  usePathname();

  const chatMutation = useApiMutation(sendBidRequestChatMessageFn, {
    onSuccess: (data) => {
      setChatMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);

      let updatesMade = false;
      const updates: string[] = [];

      const hasUpdates =
        data.files ||
        data.placeholders ||
        data.targetLanguages ||
        data.timelineSettings ||
        data.projectInformation;

      if (hasUpdates) {
        if (data.files && Array.isArray(data.files)) {
          dispatch(setFiles(data.files));
          updates.push(`${data.files.length} files`);
          updatesMade = true;
        }

        if (data.placeholders && Array.isArray(data.placeholders)) {
          dispatch(setPlaceholders(data.placeholders));
          updates.push(`${data.placeholders.length} placeholders`);
          updatesMade = true;
        }

        if (data.targetLanguages && Array.isArray(data.targetLanguages)) {
          dispatch(setTargetLanguages(data.targetLanguages));
          updates.push(`${data.targetLanguages.length} languages`);
          updatesMade = true;
        }

        if (data.timelineSettings) {
          dispatch(
            setTimelineSettings(normalizeTimelineSettings(data.timelineSettings, timelineSettings)),
          );
          updates.push('timeline settings');
          updatesMade = true;
        }

        if (data.projectInformation) {
          dispatch(setProjectInformation(data.projectInformation));
          updates.push('project information');
          updatesMade = true;
        }

        setTimeout(() => {
          // Small delay for UI update
        }, 150);
      }

      console.log('Full AI Response:', data);

      if (updatesMade) {
        toast.success({
          title: 'Bid Request Updated',
          description: `AI updated: ${updates.join(', ')}`,
        });
      } else {
        toast.success({
          title: 'AI Response',
          description: data.message,
        });
      }
    },
    onError: (error) => {
      console.error('Failed to send chat message:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error({
        title: 'Chat Error',
        description: `Failed to send message: ${errorMessage}`,
      });
    },
  });

  // NOTE:
  // - Create-mode reset is handled in `src/app/bid-request/page.tsx` (mount/reset).
  // - Edit-mode hydration is handled in `src/app/bid-request/edit/[id]/page.tsx`.
  // Keeping resets out of the layout avoids client-transition races.

  useEffect(() => {
    const defaultTitle = bidId
      ? `Update Bid Request BID-${String(bidId).padStart(3, '0')}`
      : getRouteLabel(ROUTES.BID_REQUEST) || 'Request Builder';

    let defaultSubtitle: string | null = null;

    if (bidId && bidSubject) {
      defaultSubtitle = `Modifying: ${bidSubject}`;
    } else if (projectInformation?.project_name) {
      defaultSubtitle = projectInformation.project_name;
    } else if (isPmAccess && clientOrganization) {
      defaultSubtitle = `Client: ${clientOrganization.name}`;
    } else if (managingOrganization) {
      defaultSubtitle = `Managing: ${managingOrganization.name}`;
    }

    dispatch(setBidHeader({ title: defaultTitle, subtitle: defaultSubtitle }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    bidId,
    bidSubject,
    isPmAccess,
    projectInformation?.project_name,
    managingOrganization,
    clientOrganization,
  ]);

  useEffect(() => {
    if (chatMutation.isPending) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setElapsedSeconds(0);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [chatMutation.isPending]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const panelHeight = window.innerHeight - 140;
      const maxHeight = Math.floor(panelHeight * 0.5) - 80;
      const newHeight = Math.min(textarea.scrollHeight, Math.max(maxHeight, 100));
      textarea.style.height = `${newHeight}px`;
    }
  }, [chatMessage]);

  interface ImportFileData {
    id?: string;
    name?: string;
    source_language?: string;
    content_type?: string;
    word_count?: number;
    translation_methodology?: {
      code: string;
      name: string;
    };
    dtp_required?: boolean;
    redaction_required?: boolean;
    timestamp?: number;
  }

  interface ImportData {
    files?: ImportFileData[];
    placeholders?: IBidPlaceholderDetails[];
    targetLanguages?: string[];
    timelineSettings?: ITimelineSettingsDetails;
    projectInformation?: IProjectInformationDetails;
  }

  const handleImportSettings = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          throw new Error('Invalid file content');
        }
        const importData = JSON.parse(result) as ImportData;

        if (!importData || typeof importData !== 'object') {
          throw new Error('Invalid file format');
        }

        const convertedPlaceholders: IBidPlaceholderDetails[] = [];

        if (importData.files && Array.isArray(importData.files)) {
          importData.files.forEach((fileData: ImportFileData) => {
            const placeholder: IBidPlaceholderDetails = {
              id: fileData.id || `placeholder-${Date.now()}-${Math.random()}`,
              name: fileData.name || 'file_to_upload',
              extension: fileData.name ? fileData.name.split('.').pop() || 'docx' : 'docx',
              source_language: fileData.source_language || 'en-US',
              content_type: fileData.content_type || 'Other',
              word_count: fileData.word_count || 0,
              translation_methodology: fileData.translation_methodology || {
                code: 'methodology_basic',
                name: 'Single Forward Translation',
              },
              dtp_required: (fileData.dtp_required ?? false) as false,
              redaction_required: fileData.redaction_required || false,
              timestamp: fileData.timestamp || Date.now(),
              is_placeholder: true,
              is_reference: false,
            };
            convertedPlaceholders.push(placeholder);
          });
        }

        const allPlaceholders = [...convertedPlaceholders, ...(importData.placeholders || [])];

        if (allPlaceholders.length > 0) {
          setPlaceholders(allPlaceholders);
        }

        if (importData.targetLanguages && Array.isArray(importData.targetLanguages)) {
          setTargetLanguages(importData.targetLanguages);
        }
        if (importData.timelineSettings) {
          setTimelineSettings(importData.timelineSettings);
        }
        if (importData.projectInformation) {
          setProjectInformation(importData.projectInformation);
        }

        console.log('Bid settings imported successfully');
        const filesCount = importData.files?.length || 0;
        const message =
          filesCount > 0
            ? `Settings imported successfully!\n\n${filesCount} file(s) have been converted to placeholders. You can upload the actual files or keep them as placeholders.\n\nClick OK to refresh and see the imported settings.`
            : 'Settings imported successfully! Click OK to refresh and see the changes.';

        alert(message);

        setTimeout(() => {
          window.location.reload();
        }, 100);
      } catch (error) {
        console.error('Failed to import bid settings:', error);
        alert('Failed to import settings. Please check the file format and try again.');
      }
    };

    reader.readAsText(file);
    event.target.value = '';
  };

  const handleExportSettings = () => {
    try {
      const exportData = {
        files,
        placeholders,
        targetLanguages,
        timelineSettings,
        projectInformation,
        metadata: {
          exportedAt: new Date().toISOString(),
          version: '1.0.0',
        },
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `bid-request-settings-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      console.log('Bid settings exported successfully');
    } catch (error) {
      console.error('Failed to export bid settings:', error);
      alert('Failed to export settings. Please try again.');
    }
  };

  const handleRestartBuilder = () => {
    fileManager.clearAll();
    dispatch(resetBidState());
  };

  const handleChatMessageKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSendMessage = () => {
    if (!chatMessage.trim() || chatMutation.isPending) return;

    const userMessage = chatMessage.trim();
    setChatMessage('');

    setChatMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    const bidRequestData = {
      files,
      placeholders,
      targetLanguages,
      timelineSettings,
      projectInformation,
    };

    chatMutation.mutate({
      message: userMessage,
      bid_request_data: bidRequestData,
    });
  };

  return (
    <>
      <Container padding='2xsmall' size='expand' className='page__container'>
        <div style={{ display: 'flex', gap: '0', flex: 1, position: 'relative' }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              flex: 1,
              transition: 'all 0.3s ease',
            }}
          >
            <CardHeader
              style={{ flexWrap: 'wrap' }}
              divider
              contentProps={{ style: { minWidth: 300 } }}
              tagline={
                bidId && (
                  <Button
                    variant='ghost'
                    size='xsmall'
                    onClick={() => {
                      router.push(`/review-bids/${bidId}`);
                      dispatch(resetBidState());
                    }}
                    startIcon={<IconArrowLeft />}
                  >
                    Back to Bid {`BID-${String(bidId).padStart(3, '0')}`}
                  </Button>
                )
              }
              size='large'
              cardTitle={bidHeader.title || getRouteLabel(ROUTES.BID_REQUEST) || 'Request Builder'}
              subtitle={bidHeader.subtitle || undefined}
              className='bid-request__header'
              endSlot={
                <Flex style={{ alignItems: 'flex-end' }} gap='2'>
                  <BidSteps showIconsOnly={false} />

                  <Flex gap='2'>
                    {/*<ButtonGroup variant='surface' color='default'>*/}
                    <Button
                      variant='surface'
                      color='default'
                      isIconOnly
                      onClick={handleRestartBuilder}
                      title='Restart'
                    >
                      <IconRotate2 />
                    </Button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='.json'
                      onChange={handleImportSettings}
                      style={{ display: 'none' }}
                    />
                    <Button
                      variant='surface'
                      onClick={() => fileInputRef.current?.click()}
                      title='Import'
                      isIconOnly
                      startIcon={<IconUpload />}
                    >
                      Import
                    </Button>
                    <Button
                      isIconOnly
                      variant='surface'
                      onClick={handleExportSettings}
                      title='Export'
                      startIcon={<IconDownload />}
                    >
                      Export
                    </Button>
                    {/*</ButtonGroup>*/}
                    <AnimatePresence>
                      {!showAIChat && (
                        <Tooltip content='CliniphAI assistant'>
                          <motion.div
                            drag
                            dragMomentum={false}
                            dragElastic={0.1}
                            dragConstraints={{
                              top: -24,
                              left:
                                -(typeof window !== 'undefined' ? window.innerWidth : 1000) + 76,
                              right: 0,
                              bottom:
                                (typeof window !== 'undefined' ? window.innerHeight : 1000) - 140,
                            }}
                            initial={{
                              scale: 0,
                              opacity: 0,
                              rotate: -180,
                              y: 20,
                            }}
                            animate={{
                              scale: 1,
                              opacity: 1,
                              rotate: 0,
                              y: 0,
                            }}
                            exit={{
                              scale: 0,
                              opacity: 0,
                              rotate: 180,
                              y: -20,
                            }}
                            transition={{
                              type: 'spring',
                              stiffness: 260,
                              damping: 20,
                            }}
                            whileDrag={{ cursor: 'grabbing', scale: 1.05 }}
                            style={{
                              // position: 'fixed',
                              // top: '84px',
                              // right: '20px',
                              zIndex: 1001,
                            }}
                          >
                            <Button
                              asChild
                              variant='surface'
                              color='info'
                              isIconOnly
                              style={{ border: '2px solid rgba(255, 255, 255, 0.5)' }}
                            >
                              <motion.button
                                onClick={() => setShowAIChat(true)}
                                animate={{
                                  boxShadow: [
                                    '0 4px 16px -3px rgba(0, 78, 235, 0.3)',
                                    '0 8px 24px -3px  rgba(0, 78, 235, 0.5)',
                                    '0 4px 16px -3px rgba(0, 78, 235, 0.3)',
                                  ],
                                }}
                                transition={{
                                  boxShadow: {
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  },
                                }}
                                whileHover={{
                                  scale: 1.15,
                                  rotate: [0, -10, 10, -10, 10, -10, 0],
                                  transition: {
                                    rotate: { duration: 0.6 },
                                    scale: { duration: 0.2 },
                                  },
                                }}
                                whileTap={{ scale: 0.9 }}
                                // style={{
                                //   width: '56px',
                                //   height: '56px',
                                //   borderRadius: '50%',
                                //   border: 'none',
                                //   backgroundColor: 'var(--accent-3)',
                                //   cursor: 'pointer',
                                //   display: 'flex',
                                //   alignItems: 'center',
                                //   justifyContent: 'center',
                                //   padding: '12px',
                                // }}
                              >
                                <CliniphaiLogo />
                              </motion.button>
                            </Button>
                          </motion.div>
                        </Tooltip>
                      )}
                    </AnimatePresence>
                  </Flex>
                </Flex>
              }
            />

            {children}
          </motion.div>

          <div
            style={{
              position: 'sticky',
              top: 'var(--space-4)',
              bottom: 'var(--space-4)',
              maxHeight: 'calc(100vh - var(--space-4) - var(--space-4)  - var(--space-4))',
              width: showAIChat ? '400px' : '0',
              transition: 'width 0.3s ease',
              transitionDelay: showAIChat ? '0s' : '0.3s',
              flexShrink: 0,
              right: 'var(--space-0)',
              display: 'flex',
              // alignItems: 'flex-start',
              marginLeft: 'var(--space-4)',
              overflow: 'hidden',

              // height: showAIChat ? 'calc(100vh - 20px)' : '0',
            }}
          >
            <AnimatePresence mode='wait'>
              {showAIChat && (
                <Card asChild disablePadding size='xsmall' color='secondary' variant='contained'>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.3 } }}
                    exit={{ opacity: 0, transition: { duration: 0.3, delay: 0 } }}
                    style={{
                      // width: '100%',
                      // maxHeight: '100%',
                      flex: '1',
                      overflow: 'hidden',
                    }}
                  >
                    <CardHeader
                      divider
                      // size='xsmall'
                      align='center'
                      startSlot={<CliniphaiLogo size={24} />}
                      cardTitle={'CliniphAI assistant'}
                      endSlot={
                        <Button
                          size='small'
                          variant='text'
                          isIconOnly
                          onClick={() => setShowAIChat(false)}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = 'var(--gray-4)')
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = 'transparent')
                          }
                        >
                          <IconArrowRight />
                        </Button>
                      }
                    />

                    <ScrollArea>
                      <CardContent
                        className='ai-chat-messages'
                        style={{
                          flex: 1,
                          minHeight: 0,
                          padding: '16px',
                          overflowY: 'auto',
                          overflowX: 'hidden',
                          display: 'flex',
                          flexDirection: 'column-reverse',
                          gap: '12px',
                        }}
                      >
                        {chatMessages.length === 0 && !chatMutation.isPending ? (
                          <div
                            style={{
                              flex: 1,
                              display: 'flex',
                              alignItems: 'flex-start',
                              justifyContent: 'flex-start',
                              flexDirection: 'column',
                              color: 'var(--gray-11)',
                              fontSize: '0.875rem',
                              textAlign: 'left',
                            }}
                          >
                            <p
                              style={{
                                margin: '0 0 16px 0',
                                fontSize: '0.8125rem',
                                color: 'var(--gray-11)',
                                lineHeight: '1.5',
                              }}
                            >
                              Give me instructions to create or update your bid request. I can help
                              with:
                            </p>
                            <ul
                              style={{
                                margin: '0 0 16px 0',
                                paddingLeft: '20px',
                                fontSize: '0.75rem',
                                color: 'var(--gray-10)',
                                lineHeight: '1.6',
                              }}
                            >
                              <li>Creating placeholders with specific formats</li>
                              <li>Setting target languages and locales</li>
                              <li>Configuring translation methodologies</li>
                              <li>Setting up project timeline and milestones</li>
                              <li>Adding project information and requirements</li>
                            </ul>
                            <div
                              onClick={() => {
                                setChatMessage(
                                  'Create a bid request for 3 clinical documents (put placeholders for now): Protocol (5000 words), ICF (2000 words), and Patient Diary (1500 words). Target languages: Spanish (Mexico), French (France), German (Germany). Use Tier 2 methodology. Set project due date to December 20, 2025. Create language-based milestones.',
                                );
                              }}
                              style={{
                                padding: '12px',
                                backgroundColor: 'var(--accent-2)',
                                border: '1px solid var(--accent-6)',
                                borderRadius: '6px',
                                marginBottom: '8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--accent-3)';
                                e.currentTarget.style.borderColor = 'var(--accent-8)';
                                e.currentTarget.style.transform = 'translateY(-1px)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'var(--accent-2)';
                                e.currentTarget.style.borderColor = 'var(--accent-6)';
                                e.currentTarget.style.transform = 'translateY(0)';
                              }}
                            >
                              <p
                                style={{
                                  margin: '0 0 8px 0',
                                  fontSize: '0.75rem',
                                  fontWeight: '600',
                                  color: 'var(--accent-11)',
                                }}
                              >
                                Example prompt:
                              </p>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: '0.6875rem',
                                  color: 'var(--accent-11)',
                                  fontStyle: 'italic',
                                  lineHeight: '1.4',
                                }}
                              >
                                "Create a bid request for 3 clinical documents (put placeholders for
                                now): Protocol (5000 words), ICF (2000 words), and Patient Diary
                                (1500 words). Target languages: Spanish (Mexico), French (France),
                                German (Germany). Use Tier 2 methodology. Set project due date to
                                December 20, 2025. Create language-based milestones."
                              </p>
                            </div>
                            <p
                              style={{
                                margin: 0,
                                fontSize: '0.6875rem',
                                color: 'var(--gray-9)',
                                fontStyle: 'italic',
                              }}
                            >
                              Processing typically takes 30-40 seconds. Forms will update
                              automatically.
                            </p>
                          </div>
                        ) : (
                          <>
                            {chatMutation.isPending && (
                              <div
                                style={{
                                  padding: '12px',
                                  borderRadius: '8px',
                                  backgroundColor: 'var(--gray-3)',
                                  color: 'var(--gray-11)',
                                  fontSize: '0.875rem',
                                  maxWidth: '85%',
                                  alignSelf: 'flex-start',
                                  fontStyle: 'italic',
                                }}
                              >
                                Thinking... ({elapsedSeconds}s)
                              </div>
                            )}
                            {chatMessages
                              .slice()
                              .reverse()
                              .map((msg, index) => (
                                <div
                                  key={chatMessages.length - 1 - index}
                                  style={{
                                    padding: '12px',
                                    borderRadius: '8px',
                                    backgroundColor:
                                      msg.role === 'user' ? 'var(--accent-3)' : 'var(--gray-3)',
                                    color:
                                      msg.role === 'user' ? 'var(--accent-11)' : 'var(--gray-12)',
                                    fontSize: '0.875rem',
                                    lineHeight: '1.5',
                                    maxWidth: '85%',
                                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    wordWrap: 'break-word',
                                  }}
                                >
                                  {msg.content}
                                </div>
                              ))}
                          </>
                        )}
                      </CardContent>
                    </ScrollArea>

                    <CardFooter
                      style={{
                        // borderTop: '1px solid var(--gray-6)',
                        // backgroundColor: 'var(--gray-1)',
                        display: 'flex',
                        flexDirection: 'column',
                        flexShrink: 0,
                        // minHeight: '64px',
                        maxHeight: '50%',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <TextArea
                        variant='ghost'
                        ref={textareaRef}
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyDown={handleChatMessageKeyDown}
                        placeholder='Type your message... (Shift+Enter for new line)'
                        className='ai-chat-textarea'
                      />
                      <Tooltip
                        content={
                          <>
                            Send
                            <Kbd
                              size='small'
                              ml='2'
                              variant={'classic'}
                              style={{
                                opacity: !chatMessage.trim() || chatMutation.isPending ? 0.3 : 1,
                              }}
                            >
                              Enter
                            </Kbd>
                          </>
                        }
                      >
                        <Button
                          style={{
                            alignSelf: 'end',
                          }}
                          variant='contained'
                          size='small'
                          onClick={() => {
                            void handleSendMessage();
                          }}
                          disabled={!chatMessage.trim() || chatMutation.isPending}
                          color='primary'
                          startIcon={<IconSend />}
                        >
                          Send
                        </Button>
                      </Tooltip>
                    </CardFooter>
                  </motion.div>
                </Card>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </>
  );
};

export default BidRequestLayout;
