'use client';

import { IconFileText, IconLanguage, IconPlus, IconX } from '@tabler/icons-react';
import React, { useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  Flex,
  ScrollArea,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRoot,
  TableRow,
} from '@/components/ui';

interface MilestoneMatrixPopupProps {
  isOpen: boolean;
  onClose: () => void;
  files: Array<{ id: string; name: string }>;
  languages: string[];
  onAddByLanguage: () => void;
  onAddByFiles: () => void;
  onAddByAllCombinations: (selectedCells: Set<string>) => void;
  onAddSingle: () => void;
  onAddBySelection?: (selectedCells: Set<string>) => void;
}

export const MilestoneMatrixPopup: React.FC<MilestoneMatrixPopupProps> = ({
  isOpen,
  onClose,
  files,
  languages,
  onAddByLanguage,
  onAddByFiles,
  onAddByAllCombinations,
  onAddSingle,
  onAddBySelection,
}) => {
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionStart, setSelectionStart] = useState<{
    fileIndex: number;
    langIndex: number;
  } | null>(null);
  const [draggedColumnIndex, setDraggedColumnIndex] = useState<number | null>(null);
  const [draggedRowIndex, setDraggedRowIndex] = useState<number | null>(null);
  const [fileOrder, setFileOrder] = useState<string[]>([]);
  const [languageOrder, setLanguageOrder] = useState<string[]>([]);

  const handleCellMouseDown = (fileIndex: number, langIndex: number) => {
    setIsSelecting(true);
    setSelectionStart({ fileIndex, langIndex });
    const cellId = `${fileIndex}-${langIndex}`;
    setSelectedCells(new Set([cellId]));
  };

  const handleCellMouseEnter = (fileIndex: number, langIndex: number) => {
    if (!isSelecting || !selectionStart) return;

    const newSelected = new Set<string>();
    const startFile = Math.min(selectionStart.fileIndex, fileIndex);
    const endFile = Math.max(selectionStart.fileIndex, fileIndex);
    const startLang = Math.min(selectionStart.langIndex, langIndex);
    const endLang = Math.max(selectionStart.langIndex, langIndex);

    for (let f = startFile; f <= endFile; f++) {
      for (let l = startLang; l <= endLang; l++) {
        newSelected.add(`${f}-${l}`);
      }
    }
    setSelectedCells(newSelected);
  };

  const handleCellMouseUp = () => {
    setIsSelecting(false);
    setSelectionStart(null);
  };

  const handleAddByAllCombinations = () => {
    onAddByAllCombinations(selectedCells);
  };

  // Use ordered arrays or fall back to original
  const orderedFiles =
    fileOrder.length > 0
      ? (fileOrder.map((id) => files.find((f) => f.id === id)).filter(Boolean) as typeof files)
      : files;

  const orderedLanguages =
    languageOrder.length > 0
      ? (languageOrder
          .map((id) => languages.find((l) => l === id))
          .filter(Boolean) as typeof languages)
      : languages;

  // Calculate grid columns for TableRoot: first column (150px) + language columns (120px each)
  const gridColumns = useMemo(() => {
    const firstColumn = '150px';
    const languageColumns = orderedLanguages.map(() => '120px').join(' ');
    return `${firstColumn} ${languageColumns}`;
  }, [orderedLanguages]);

  if (!isOpen) return null;

  return (
    <DialogRoot open={isOpen} onOpenChange={onClose}>
      <DialogContent
        size='large'
        style={{
          width: 'calc(100vw - 200px)',
          maxWidth: '1200px',
          maxHeight: 'calc(90vh - 100px)',
        }}
      >
        <DialogHeader
          title='Create Milestones'
          endSlot={
            <DialogClose>
              <Button variant='ghost' size='medium' isIconOnly>
                <IconX />
              </Button>
            </DialogClose>
          }
        />
        <DialogBody>
          {/* Matrix */}
          <ScrollArea
            scrollbars='both'
            style={{
              flex: 1,
              minHeight: 0,
              marginBottom: '20px',
            }}
          >
            <TableRoot
              columns={gridColumns}
              noScrollArea
              withDividers
              style={{
                width: '100%',
              }}
            >
              <TableHeader sticky={false}>
                <TableRow>
                  <TableHeaderCell
                    stickyFirst
                    style={{
                      minWidth: '150px',
                    }}
                  >
                    Language / Document
                  </TableHeaderCell>
                  {orderedLanguages.map((lang, idx) => (
                    <TableHeaderCell
                      key={idx}
                      draggable
                      justify='center'
                      style={{
                        backgroundColor:
                          draggedRowIndex === idx ? 'var(--accent-4)' : 'var(--gray-3)',
                        minWidth: '10px',
                        cursor: 'move',
                        transition: 'background-color 0.15s ease',
                      }}
                      onDragStart={(e) => {
                        setDraggedRowIndex(idx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDragEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent-3)';
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          draggedRowIndex === idx ? 'var(--accent-4)' : 'var(--gray-3)';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedRowIndex !== null && draggedRowIndex !== idx) {
                          const newOrder = [
                            ...(languageOrder.length > 0 ? languageOrder : orderedLanguages),
                          ];
                          const [removed] = newOrder.splice(draggedRowIndex, 1);
                          newOrder.splice(idx, 0, removed);
                          setLanguageOrder(newOrder);
                          setSelectedCells(new Set());
                        }
                        setDraggedRowIndex(null);
                        e.currentTarget.style.backgroundColor = 'var(--gray-3)';
                      }}
                      onDragEnd={() => {
                        setDraggedRowIndex(null);
                      }}
                      onMouseEnter={(e) => {
                        if (draggedRowIndex === null) {
                          e.currentTarget.style.backgroundColor = 'var(--gray-4)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (draggedRowIndex === null) {
                          e.currentTarget.style.backgroundColor = 'var(--gray-3)';
                        }
                      }}
                    >
                      {lang}
                    </TableHeaderCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody onMouseUp={handleCellMouseUp} onMouseLeave={handleCellMouseUp}>
                {orderedFiles.map((file, fileIdx) => (
                  <TableRow key={fileIdx}>
                    <TableCell
                      stickyFirst
                      draggable
                      style={{
                        backgroundColor:
                          draggedColumnIndex === fileIdx ? 'var(--accent-4)' : 'var(--gray-2)',
                        cursor: 'move',
                        transition: 'background-color 0.15s ease',
                      }}
                      onDragStart={(e) => {
                        setDraggedColumnIndex(fileIdx);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDragEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent-3)';
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.style.backgroundColor =
                          draggedColumnIndex === fileIdx ? 'var(--accent-4)' : 'var(--gray-2)';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedColumnIndex !== null && draggedColumnIndex !== fileIdx) {
                          const newOrder = [
                            ...(fileOrder.length > 0 ? fileOrder : orderedFiles.map((f) => f.id)),
                          ];
                          const [removed] = newOrder.splice(draggedColumnIndex, 1);
                          newOrder.splice(fileIdx, 0, removed);
                          setFileOrder(newOrder);
                          setSelectedCells(new Set());
                        }
                        setDraggedColumnIndex(null);
                        e.currentTarget.style.backgroundColor = 'var(--gray-2)';
                      }}
                      onDragEnd={() => {
                        setDraggedColumnIndex(null);
                      }}
                      onMouseEnter={(e) => {
                        if (draggedColumnIndex === null) {
                          e.currentTarget.style.backgroundColor = 'var(--gray-3)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (draggedColumnIndex === null) {
                          e.currentTarget.style.backgroundColor = 'var(--gray-2)';
                        }
                      }}
                    >
                      {file.name}
                    </TableCell>
                    {orderedLanguages.map((_lang, langIdx) => {
                      const cellId = `${fileIdx}-${langIdx}`;
                      const isSelected = selectedCells.has(cellId);
                      return (
                        <TableCell
                          key={langIdx}
                          justify='center'
                          style={{
                            cursor: 'pointer',
                            backgroundColor: isSelected ? 'var(--accent-3)' : 'white',
                            transition: 'background-color 0.15s ease',
                            userSelect: 'none',
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleCellMouseDown(fileIdx, langIdx);
                          }}
                          onMouseEnter={() => handleCellMouseEnter(fileIdx, langIdx)}
                        >
                          {isSelected && <Checkbox defaultChecked checked />}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </TableRoot>
          </ScrollArea>
        </DialogBody>

        {/* Action Buttons */}
        <DialogFooter>
          <Flex gap='2' wrap='wrap' align='center' style={{ width: '100%' }}>
            <Button
              disabled={selectedCells.size === 0}
              type='button'
              size='small'
              variant='outlined'
              mr='auto'
              onClick={() => setSelectedCells(new Set())}
            >
              Clear Selection
            </Button>
            <Button
              className='bid-request__button'
              startIcon={<IconLanguage />}
              variant='outlined'
              size='small'
              onClick={() => {
                onAddByLanguage();
                onClose();
              }}
            >
              By Language
            </Button>
            <Button
              className='bid-request__button'
              startIcon={<IconFileText />}
              variant='outlined'
              size='small'
              onClick={() => {
                onAddByFiles();
                onClose();
              }}
            >
              By Documents
            </Button>
            <Button
              className='bid-request__button'
              variant='outlined'
              size='small'
              disabled={selectedCells.size === 0}
              onClick={() => {
                handleAddByAllCombinations();
                onClose();
              }}
            >
              By All Combinations ({selectedCells.size})
            </Button>
            {onAddBySelection && (
              <Button
                className='bid-request__button'
                variant='outlined'
                size='small'
                disabled={selectedCells.size === 0}
                onClick={() => {
                  onAddBySelection(selectedCells);
                  onClose();
                }}
              >
                By Selection ({selectedCells.size})
              </Button>
            )}
            <Button
              className='bid-request__button'
              startIcon={<IconPlus />}
              variant='outlined'
              size='small'
              onClick={() => {
                onAddSingle();
                onClose();
              }}
            >
              Custom
            </Button>
          </Flex>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};
