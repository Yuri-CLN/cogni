'use client';

import { IconPlus, IconTable, IconLayoutGrid } from '@tabler/icons-react';
import { useState, useCallback } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Button,
  Card,
  CardContent,
  Container,
  Flex,
  Text,
  EmptyContent,
  SegmentedControl,
  AlertDialogRoot,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import {
  useParticipants,
  useCreateParticipant,
  useUpdateParticipant,
  useDeleteParticipant,
} from '@/services/queriesFn/cogdebriefParticipantsFn';
import type { Participant } from '@/types/projects';
import { ProjectHeader } from '../_components/ProjectHeader';
import { ParticipantModal } from './_components/ParticipantModal';
import { ParticipantCard } from './_components/ParticipantCard';
import { ParticipantsDataGrid } from './_components/ParticipantsDataGrid';
import { useViewMode } from '@/utils/useViewMode';

type ProjectSection = 'overview' | 'setup' | 'participants';

function useProjectSection(): ProjectSection {
  const pathname = usePathname();
  const sections: ProjectSection[] = ['overview', 'setup', 'participants'];
  
  const currentSection = sections.find(section => 
    pathname.includes(`/${section}`)
  ) || 'overview';
  
  return currentSection;
}

export default function ParticipantsPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;
  const currentSection = useProjectSection();

  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: participants = [], isLoading: participantsLoading } = useParticipants(projectId);
  const createParticipantMutation = useCreateParticipant();
  const updateParticipantMutation = useUpdateParticipant();
  const deleteParticipantMutation = useDeleteParticipant();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [deletingParticipant, setDeletingParticipant] = useState<Participant | null>(null);

  // Use view mode hook for table/cards switching
  const { viewMode, handleViewModeChange } = useViewMode({
    storageKey: 'participants-view-mode',
    defaultView: 'table',
    validViews: ['table', 'cards'] as const,
    alwaysIncludeQueryParam: true,
  });

  const handleBack = () => {
    router.push('/projects');
  };

  const handleSectionChange = (section: ProjectSection) => {
    if (section === 'overview') {
      router.push(`/projects/${projectId}`);
    } else {
      router.push(`/projects/${projectId}/${section}`);
    }
  };

  const handleCreateClick = () => {
    setEditingParticipant(null);
    setIsModalOpen(true);
  };

  const handleEdit = (participantId: string) => {
    const participant = participants.find((p) => p.id === participantId);
    if (participant) {
      setEditingParticipant(participant);
      setIsModalOpen(true);
    }
  };

  const handleDeleteClick = (participantId: string) => {
    const participant = participants.find((p) => p.id === participantId);
    if (participant) {
      setDeletingParticipant(participant);
    }
  };

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingParticipant) return;

    try {
      await deleteParticipantMutation.mutateAsync({
        projectId,
        participantId: deletingParticipant.id,
      });
      toast.success('Participant deleted');
      setDeletingParticipant(null);
    } catch (error) {
      toast.error('Failed to delete participant');
      console.error('Delete error:', error);
    }
  }, [deleteParticipantMutation, projectId, deletingParticipant]);

  const handleStatusChange = useCallback(async (participantId: string, newStatus: string) => {
    try {
      await updateParticipantMutation.mutateAsync({
        projectId,
        participantId,
        data: { status: newStatus as Participant['status'] },
      });
      toast.success('Status updated');
    } catch (error) {
      toast.error('Failed to update status');
      console.error('Status update error:', error);
    }
  }, [updateParticipantMutation, projectId]);

  const handleCreate = useCallback(async (data: { demographics: Record<string, unknown>; status: string }) => {
    await createParticipantMutation.mutateAsync({
      projectId,
      data,
    });
  }, [createParticipantMutation, projectId]);

  const handleUpdate = useCallback(async (participantId: string, data: { demographics: Record<string, unknown> }) => {
    await updateParticipantMutation.mutateAsync({
      projectId,
      participantId,
      data,
    });
  }, [updateParticipantMutation, projectId]);

  const buildSurveyJson = () => {
    // Use the demographics survey from the project's customDemographicFields
    // For now, use default survey
    return null; // null means use default survey
  };

  const surveyJson = buildSurveyJson();

  if (projectLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Text>Loading project...</Text>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Flex direction='column' align='center' gap='4' py='12'>
          <Text color='gray'>Project not found</Text>
          <Link href='/projects'>
            <Button variant='outlined'>Back to Projects</Button>
          </Link>
        </Flex>
      </Container>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-participants__page'
    >
      <Card isPanel size='small' disablePadding className='project-participants__card' style={{ flex: 1 }}>
        <ProjectHeader 
          project={project} 
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <Flex direction='column' gap='4' p='4'>
          <Flex justify='between' align='center' className='project-participants__header'>
            <Text size='large' weight='bold'>
              Participants
            </Text>
            <Flex align='center' gap='3'>
              <SegmentedControl
                items={[
                  { value: 'table', label: 'Table', icon: <IconTable size={16} /> },
                  { value: 'cards', label: 'Cards', icon: <IconLayoutGrid size={16} /> },
                ]}
                value={viewMode}
                onValueChange={(value) => handleViewModeChange(value as 'table' | 'cards')}
                size='medium'
              />
              <Button onClick={handleCreateClick} startIcon={<IconPlus size={16} />}>
                Add Participant
              </Button>
            </Flex>
          </Flex>

          {/* Participants List */}
          {participantsLoading ? (
            <Card>
              <CardContent>
                <Text color='gray'>Loading participants...</Text>
              </CardContent>
            </Card>
          ) : participants.length === 0 ? (
            <Card>
              <CardContent>
                <EmptyContent
                  title='No participants yet'
                  description='Add your first participant to get started.'
                  icon={<IconPlus />}
                  actions={
                    <Button onClick={handleCreateClick} startIcon={<IconPlus size={16} />}>
                      Add First Participant
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <ParticipantsDataGrid
              participants={participants}
              loading={participantsLoading}
              onStatusChange={handleStatusChange}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              viewMode={viewMode}
            />
          )}
        </Flex>
      </Card>

      {/* Participant Modal */}
      <ParticipantModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingParticipant(null);
        }}
        participant={editingParticipant}
        projectId={projectId}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        surveyJson={surveyJson}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialogRoot open={!!deletingParticipant} onOpenChange={(open) => !open && setDeletingParticipant(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete participant</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. Participant <strong>{deletingParticipant?.codedId}</strong> will be permanently removed.
          </AlertDialogDescription>
          <Flex justify='end' gap='3' mt='4'>
            <AlertDialogCancel asChild>
              <Button variant='outlined'>Cancel</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                color='error'
                variant='contained'
                disabled={deleteParticipantMutation.isPending}
                onClick={() => void handleDeleteConfirm()}
              >
                {deleteParticipantMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </AlertDialogAction>
          </Flex>
        </AlertDialogContent>
      </AlertDialogRoot>
    </Flex>
  );
}
