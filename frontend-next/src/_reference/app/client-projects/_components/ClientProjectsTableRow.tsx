import { IconCalendar, IconClock } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import type { Project } from '@/app/client-projects/_hooks/useClientProjects';
import { LocaleTag, StatusChip, TableCell, TableRow } from '@/components/ui';
import { formatRelativeTime, formatTargetDate } from '@/utils/dateUtils';

interface FileToTranslate {
  id?: number;
  file_uuid?: string;
  file_name?: string;
  file_size?: number;
  file_type?: string;
  word_count?: number;
  wordCount?: number;
  words?: number;
  source_language?: string;
  target_languages?: string[];
  methodology?: string;
}

interface ProjectParameters {
  files_to_translate?: FileToTranslate[];
  [key: string]: unknown;
}

interface FormatFilesAndWordsResult {
  filesText: string;
  wordsText: string;
  totalWords: number;
  filesCount: number;
}

const formatFilesAndWords = (parameters?: ProjectParameters): FormatFilesAndWordsResult => {
  const filesToTranslate = parameters?.files_to_translate || [];
  const filesCount = Array.isArray(filesToTranslate) ? filesToTranslate.length : 0;

  const totalWords = Array.isArray(filesToTranslate)
    ? filesToTranslate.reduce((sum: number, file: FileToTranslate) => {
        const wordCount =
          typeof file.word_count === 'number'
            ? file.word_count
            : typeof file.wordCount === 'number'
              ? file.wordCount
              : typeof file.words === 'number'
                ? file.words
                : 0;
        return sum + wordCount;
      }, 0)
    : 0;

  return {
    filesText: `${filesCount} file${filesCount !== 1 ? 's' : ''}`,
    wordsText: `${totalWords.toLocaleString()} words`,
    totalWords,
    filesCount,
  };
};

const formatDate = (dateString: string): string => {
  try {
    return formatRelativeTime(dateString);
  } catch {
    return new Date(dateString).toLocaleDateString();
  }
};

export const ClientProjectsTableRow = ({ project }: { project: Project }) => {
  const router = useRouter();
  const fileData = formatFilesAndWords(project.parameters as ProjectParameters | undefined);
  const customStatusLabel =
    typeof project.custom_status === 'object' && project.custom_status !== null
      ? (project.custom_status as { label?: string }).label
      : typeof project.custom_status === 'string'
        ? project.custom_status
        : undefined;

  return (
    <TableRow>
      {/* ID */}
      <TableCell>
        <div className='client-projects-table__id'>{project.id}</div>
      </TableCell>

      {/* Status */}
      <TableCell>
        <StatusChip
          entityType='client-project'
          status={customStatusLabel || project.status || ''}
          size='small'
        />
      </TableCell>

      {/* Project Name */}
      <TableCell>
        <div
          onClick={() => router.push(`/client-projects/${project.id}`)}
          className='client-projects-table__title'
        >
          {project.title}
        </div>
      </TableCell>

      {/* Files/Words */}
      <TableCell>
        <div className='client-projects-table__files'>
          <div className='client-projects-table__files-count'>{fileData.filesText}</div>
          <div className='client-projects-table__words'>{fileData.wordsText}</div>
        </div>
      </TableCell>

      {/* Last Updated */}
      <TableCell>
        <div className='client-projects-table__date'>
          <IconClock size={12} />
          {formatDate(project.updated_at)}
        </div>
      </TableCell>

      {/* Target Date */}
      <TableCell>
        <div className='client-projects-table__date'>
          <IconCalendar size={12} />
          {project.target_date ? formatTargetDate(project.target_date).formatted : 'Not set'}
        </div>
      </TableCell>

      {/* Languages */}
      <TableCell>
        <div className='client-projects-table__languages'>
          {project.target_languages && project.target_languages.length > 0 ? (
            <>
              {project.target_languages.slice(0, 3).map((lang: string, index: number) => (
                <LocaleTag key={index} localeCode={lang} size='small' />
              ))}
              {project.target_languages.length > 3 && (
                <span className='client-projects-table__languages-more'>
                  +{project.target_languages.length - 3} more
                </span>
              )}
            </>
          ) : (
            <span className='client-projects-table__languages-empty'>No languages</span>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
};
