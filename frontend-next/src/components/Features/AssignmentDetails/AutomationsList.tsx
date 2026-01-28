'use client';

import { IconAlertHexagon, IconInbox } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import { SurveyForm } from '@/components/Shared';
import { Badge, Button, EmptyContent, Spinner } from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string');
}

function normalizeAutomation(value: unknown): Automation | null {
  if (!isRecord(value)) return null;

  const rawId = value.id;
  const rawName = value.name;
  const id = typeof rawId === 'string' ? rawId : typeof rawId === 'number' ? String(rawId) : '';
  const name = typeof rawName === 'string' ? rawName : '';

  if (!id || !name) return null;

  return {
    id,
    name,
    description: typeof value.description === 'string' ? value.description : undefined,
    parameters: typeof value.parameters === 'string' ? value.parameters : undefined,
    assignment_types:
      typeof value.assignment_types === 'string' ? value.assignment_types : undefined,
    category: typeof value.category === 'string' ? value.category : undefined,
    scopes: isStringArray(value.scopes) ? value.scopes : [],
    forms_available: isStringArray(value.forms_available) ? value.forms_available : [],
    form_script: typeof value.form_script === 'string' ? value.form_script : undefined,
    form_context: typeof value.form_context === 'string' ? value.form_context : undefined,
    sample_data: typeof value.sample_data === 'string' ? value.sample_data : undefined,
    node_url: typeof value.node_url === 'string' ? value.node_url : undefined,
    use_authentification:
      typeof value.use_authentification === 'boolean' ? value.use_authentification : false,
    output_script: typeof value.output_script === 'string' ? value.output_script : undefined,
    external_id: typeof value.external_id === 'string' ? value.external_id : undefined,
    photo_url: typeof value.photo_url === 'string' ? value.photo_url : undefined,
    created_at: typeof value.created_at === 'string' ? value.created_at : undefined,
    updated_at: typeof value.updated_at === 'string' ? value.updated_at : undefined,
  };
}

interface Automation {
  id: string;
  name: string;
  description?: string;
  parameters?: string;
  assignment_types?: string;
  category?: string;
  scopes: string[];
  forms_available: string[];
  form_script?: string;
  form_context?: string;
  sample_data?: string;
  node_url?: string;
  use_authentification: boolean;
  output_script?: string;
  external_id?: string;
  photo_url?: string;
  created_at?: string;
  updated_at?: string;
}

interface AutomationsListProps {
  assignmentId?: number;
  assignmentType?: string;
  projectId?: string;
  projectFiles?: Array<{
    id: number;
    file_name: string;
    name?: string;
    attachment_id?: number;
    content_url?: string;
    content_type?: string;
    size?: number;
    thumbnails?: unknown[];
  }>;
}

export const AutomationsList: React.FC<AutomationsListProps> = ({
  assignmentId,
  assignmentType,
  projectId,
  projectFiles,
}) => {
  const { success: toastSuccess, error: toastError } = useToast();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAutomation, setSelectedAutomation] = useState<Automation | null>(null);
  const [triggering, setTriggering] = useState(false);
  interface AutomationResult {
    automation_name?: string;
    message?: string;
    webhook_response?: unknown;
    data?: unknown;
    [key: string]: unknown;
  }

  const [completedAutomation, setCompletedAutomation] = useState<{
    automation: Automation;
    result: AutomationResult;
  } | null>(null);

  const loadAutomations = async () => {
    if (loading || automations.length > 0) return;

    setLoading(true);
    setError(null);

    try {
      // Build URL with assignment_type filter if provided
      let url = buildApiUrl(API_ENDPOINTS.AUTOMATIONS);
      if (assignmentType) {
        url += `?assignment_type=${encodeURIComponent(assignmentType)}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch automations: ${response.status}`);
      }

      const result: unknown = await response.json();

      const rawAutomations =
        isRecord(result) && Array.isArray(result.automations) ? result.automations : [];
      const parsedAutomations = (rawAutomations as unknown[])
        .map(normalizeAutomation)
        .filter((a): a is Automation => a !== null);

      if (parsedAutomations.length > 0) {
        setAutomations(parsedAutomations);

        // Auto-select the first automation if none is selected

        if (!selectedAutomation) {
          setSelectedAutomation(parsedAutomations[0]);
        }
      }
    } catch (error) {
      console.error('Error loading automations:', error);
      setError(error instanceof Error ? error.message : 'Failed to load automations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAutomations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentType]); // Reload when assignment type changes

  // Group automations by category
  const automationsByCategory = React.useMemo(() => {
    const grouped: Record<string, Automation[]> = {};

    automations.forEach((automation) => {
      const category = automation.category || 'Uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(automation);
    });

    return grouped;
  }, [automations]);

  // Auto-select first automation when data changes
  useEffect(() => {
    if (automations.length > 0 && !selectedAutomation) {
      setSelectedAutomation(automations[0]);
    } else if (automations.length > 0 && selectedAutomation) {
      // Check if currently selected automation is still in list
      const stillValid = automations.some((auto) => auto.id === selectedAutomation.id);
      if (!stillValid) {
        setSelectedAutomation(automations[0]);
      }
    } else if (automations.length === 0) {
      setSelectedAutomation(null);
    }
  }, [automations, selectedAutomation]);

  // Function to replace {files.all} placeholder with actual file list
  const replaceFilesPlaceholder = (jsonString: string): string => {
    try {
      if (!projectFiles || projectFiles.length === 0) {
        console.log('No project files available for replacement');
        return jsonString;
      }

      // Create the file list in the format [{"text":"file name","value":file_id},...]
      const fileList = projectFiles.map((file) => ({
        text: file.file_name || file.name || `File ${file.id}`,
        value: file.attachment_id?.toString() || file.id.toString(),
      }));

      console.log('Available files for replacement:', fileList);

      // Check if the placeholder exists
      if (jsonString.includes('{files.all}')) {
        const replaced = jsonString.replace(/\{files\.all}/g, JSON.stringify(fileList));
        console.log('Replaced {files.all} with:', JSON.stringify(fileList));
        return replaced;
      }

      console.log('No {files.all} placeholder found in parameters');
      return jsonString;
    } catch (error) {
      console.error('Error replacing files placeholder:', error);
      return jsonString; // Return original string on error
    }
  };

  const handleRunAutomation = async (
    automation: Automation,
    formData?: Record<string, unknown>,
  ) => {
    console.log('Running automation:', automation.name);
    if (formData) {
      console.log('With form data:', formData);
    }

    setTriggering(true);

    try {
      // Prepare request payload
      const payload = {
        form_data: formData || {},
        assignment_id: assignmentId || null,
        project_id: projectId || null,
      };

      console.log('Sending automation trigger request:', {
        endpoint: `/hermes-api/v1/automations/${automation.id}/trigger`,
        payload: payload,
        form_data_keys: formData ? Object.keys(formData) : [],
      });

      // Call the new trigger endpoint using automation ID (external_id)
      const response = await api.post(
        `/hermes-api/v1/automations/${automation.id}/trigger`,
        payload,
      );

      if (response.success && response.data) {
        const result = response.data as AutomationResult;

        console.log('Full API response:', response);
        console.log('Response data:', response.data);
        console.log('Result webhook_response:', result.webhook_response);

        // Render output script in place if available
        if (automation.output_script && automation.output_script.trim()) {
          // Store the completed automation with result for rendering
          setCompletedAutomation({ automation, result });
        }
        // If no output_script, just show success toast

        toastSuccess({
          title: 'Automation Triggered Successfully',
          description: `${result.automation_name || automation.name} - ${result.message || 'Success'}`,
        });
      } else {
        throw new Error('Failed to trigger automation');
      }
    } catch (error) {
      console.error('Error triggering automation:', error);
      toastError({
        title: 'Automation Failed',
        description: `Failed to trigger ${automation.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
    } finally {
      setTriggering(false);
    }
  };

  if (loading) {
    return (
      <EmptyContent
        size='medium'
        withIconBox
        icon={<Spinner size='1' />}
        tagline='Loading automations...'
      />
    );
  }

  if (error) {
    return (
      <EmptyContent
        size='medium'
        state='error'
        withIconBox
        icon={<IconAlertHexagon />}
        description={error}
        title={`Error loading automations`}
      >
        <Button
          variant='contained'
          size='small'
          onClick={() => {
            void loadAutomations();
          }}
        >
          Retry
        </Button>
      </EmptyContent>
    );
  }

  if (automations.length === 0) {
    return (
      <EmptyContent
        size='medium'
        withIconBox
        icon={<IconInbox />}
        tagline={<>No automations available </>}
        description={
          assignmentType ? (
            <>
              for assignment type:{' '}
              <Badge size='xsmall' variant='contained'>
                {assignmentType}
              </Badge>
            </>
          ) : null
        }
      />
    );
  }
  // TODO: ТУТ надо застилить какую-то форму из аутоматизаций - но пока не в приоритете
  return (
    <div style={{ height: '70vh', display: 'flex', gap: '16px', alignItems: 'stretch' }}>
      {/* Left Sidebar - Automations grouped by category */}
      <div
        style={{
          width: '240px',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          height: '100%',
          backgroundColor: 'var(--gray-2)',
          borderRadius: '6px',
          padding: '12px',
          gap: '12px',
          overflowY: 'auto',
        }}
      >
        {Object.entries(automationsByCategory).map(([category, categoryAutomations]) => (
          <div key={category} style={{ marginBottom: '8px' }}>
            {/* Category Header */}
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: '600',
                color: 'var(--gray-11)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px',
                paddingLeft: '4px',
              }}
            >
              {category}
            </div>

            {/* Automation Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {categoryAutomations.map((automation) => (
                <div
                  key={automation.id}
                  onClick={() => setSelectedAutomation(automation)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px',
                    cursor: 'pointer',
                    borderRadius: '6px',
                    backgroundColor:
                      selectedAutomation?.id === automation.id ? 'var(--accent-3)' : 'transparent',
                    border:
                      selectedAutomation?.id === automation.id
                        ? '1px solid var(--accent-8)'
                        : '1px solid transparent',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedAutomation?.id !== automation.id) {
                      e.currentTarget.style.backgroundColor = 'var(--gray-3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedAutomation?.id !== automation.id) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {/* Small Automation Icon */}
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      flexShrink: 0,
                      borderRadius: '4px',
                      overflow: 'hidden',
                      backgroundColor: 'var(--gray-4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {automation.photo_url ? (
                      <img
                        src={automation.photo_url}
                        alt={automation.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        onError={(e) => {
                          // Fallback to initials if image fails
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: automation.photo_url ? 'none' : 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--gray-11)',
                        fontSize: '0.625rem',
                        fontWeight: '600',
                      }}
                    >
                      {automation.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* Automation Name Only */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        color:
                          selectedAutomation?.id === automation.id
                            ? 'var(--accent-11)'
                            : 'var(--gray-12)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {automation.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Main Panel - Single Card with Automation Details and Survey */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          height: '100%',
        }}
      >
        {selectedAutomation ? (
          <div
            style={{
              height: '100%',
              maxHeight: '100%',
              border: '1px solid var(--gray-6)',
              borderRadius: '8px',
              backgroundColor: 'var(--gray-1)',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Automation Header - Fixed at top */}
            <div
              style={{
                padding: '20px 20px 16px 20px',
                borderBottom: '1px solid var(--gray-4)',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
              }}
            >
              {/* Automation Icon */}
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  flexShrink: 0,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: 'var(--gray-4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {selectedAutomation.photo_url ? (
                  <img
                    src={selectedAutomation.photo_url}
                    alt={selectedAutomation.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    onError={(e) => {
                      // Fallback to initials if image fails
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: selectedAutomation.photo_url ? 'none' : 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--gray-11)',
                    fontSize: '1.25rem',
                    fontWeight: '600',
                  }}
                >
                  {selectedAutomation.name.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* Title and Description */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3
                  style={{
                    margin: '0 0 8px 0',
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: 'var(--gray-12)',
                  }}
                >
                  {selectedAutomation.name}
                </h3>
                {selectedAutomation.description && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.875rem',
                      color: 'var(--gray-11)',
                      lineHeight: '1.5',
                    }}
                  >
                    {selectedAutomation.description}
                  </p>
                )}
              </div>

              {/* Restart Button */}
              <Button
                variant='outlined'
                size='small'
                onClick={() => {
                  setCompletedAutomation(null);
                  setTriggering(false);
                }}
                style={{
                  flexShrink: 0,
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                }}
              >
                Restart
              </Button>
            </div>

            {/* Survey Form - Scrollable content or Output Script */}
            <div
              style={{
                flex: 1,
                padding: '20px',
                overflow: 'scroll',
                minHeight: 0,
                maxHeight: '100%',
                backgroundColor: 'var(--color-background)',
              }}
            >
              {completedAutomation &&
              completedAutomation.automation.id === selectedAutomation.id ? (
                (() => {
                  const { automation, result } = completedAutomation;

                  // Get webhook response data - try multiple paths
                  const webhookData = result.webhook_response || result.data || result || {};

                  // Embed the data directly into the script as JSON
                  const dataJson = JSON.stringify(webhookData);
                  const outputScript = automation.output_script || '';

                  // Extract body content if full HTML document (prevent layout breaking)
                  let bodyContent = outputScript;
                  let styles = '';

                  if (outputScript.includes('<body')) {
                    const bodyMatch = outputScript.match(/<body[^>]*>([\s\S]*)<\/body>/i);
                    if (bodyMatch && bodyMatch[1]) {
                      bodyContent = bodyMatch[1];
                    }
                  }

                  // Extract styles separately
                  if (outputScript.includes('<style')) {
                    const styleMatches = outputScript.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
                    if (styleMatches) {
                      styles = styleMatches
                        .map((match) => {
                          const contentMatch = match.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
                          return contentMatch ? contentMatch[1] : '';
                        })
                        .join('\n');
                    }
                  }

                  // Inject the data into the script before it runs
                  if (bodyContent && bodyContent.includes('<script>')) {
                    bodyContent = bodyContent.replace(
                      /<script>/i,
                      `<script>
window.webhookResponseData = ${dataJson};`,
                    );
                  } else if (bodyContent && bodyContent.includes('<script ')) {
                    bodyContent = bodyContent.replace(
                      /<script([^>]*)>/i,
                      `<script$1>
window.webhookResponseData = ${dataJson};`,
                    );
                  } else if (bodyContent && !bodyContent.includes('webhookResponseData')) {
                    // If no script tag found, inject at the beginning
                    bodyContent = `<script>window.webhookResponseData = ${dataJson};</script>${bodyContent}`;
                  }

                  // Also set on window object for scripts that access it directly

                  const windowWithWebhook = window as typeof window & {
                    webhookResponseData?: unknown;
                  };
                  windowWithWebhook.webhookResponseData = webhookData;

                  // Build complete HTML document with data injected for iframe
                  const stylesTag = styles ? `<style>${styles}</style>` : '';
                  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${stylesTag}
</head>
<body style="margin: 0; padding: 0; overflow: auto;">
<script>
window.webhookResponseData = ${dataJson};
</script>
</body>
</html>`;

                  return (
                    <iframe
                      srcDoc={fullHtml}
                      style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        display: 'block',
                      }}
                      sandbox='allow-scripts allow-same-origin'
                      title='Automation Output'
                    />
                  );
                })()
              ) : triggering ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    minHeight: '300px',
                    color: 'var(--gray-9)',
                  }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      border: '3px solid var(--gray-6)',
                      borderTop: '3px solid var(--accent-9)',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginBottom: '16px',
                    }}
                  />
                  <p style={{ fontSize: '0.875rem', margin: 0 }}>Triggering automation...</p>
                </div>
              ) : selectedAutomation.parameters ? (
                <SurveyForm
                  jsonConfig={replaceFilesPlaceholder(selectedAutomation.parameters)}
                  customTheme={selectedAutomation.form_context}
                  onComplete={(result: Record<string, unknown>) => {
                    console.log('Form completed:', result);

                    void handleRunAutomation(selectedAutomation, result);
                  }}
                  onValueChanged={(result) => {
                    console.log('Form values changed:', result);
                  }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: 'var(--gray-9)',
                    fontSize: '0.875rem',
                  }}
                >
                  No parameters available for this automation
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--gray-6)',
              borderRadius: '8px',
              backgroundColor: 'var(--gray-1)',
              color: 'var(--gray-9)',
              fontSize: '0.875rem',
            }}
          >
            Select an automation from the sidebar to view its details and form
          </div>
        )}
      </div>
    </div>
  );
};
