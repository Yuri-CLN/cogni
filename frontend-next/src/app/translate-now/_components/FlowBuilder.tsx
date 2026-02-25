'use client';

import dagre from '@dagrejs/dagre';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { Edge, Node, NodeProps, NodeTypes } from 'reactflow';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { IconFileText, IconPlus } from '@tabler/icons-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui';
import { Text } from '@/components/ui';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import type { TranslateNowFile, TranslateNowTask } from '../types';
import { getAvailableNextTaskTypes, getTaskChildren } from '../flowUtils';
import styles from '../translate-now.module.scss';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const fileNodeWidth = 240;
const fileNodeHeight = 88;
const taskNodeWidth = 160;
const taskNodeHeight = 80;
const plusNodeWidth = 40;
const plusNodeHeight = 40;
const direction = 'LR';

function getNodeDimensions(node: Node): { width: number; height: number } {
  if (node.type === 'fileNode') return { width: fileNodeWidth, height: fileNodeHeight };
  if (node.type === 'plusNode') return { width: plusNodeWidth, height: plusNodeHeight };
  return { width: taskNodeWidth, height: taskNodeHeight };
}

function getLayoutedElements(nodes: Node[], edges: Edge[]) {
  dagreGraph.setGraph({
    rankdir: direction,
    ranksep: 100,
    nodesep: 80,
  });

  dagreGraph.nodes().forEach((nodeId) => dagreGraph.removeNode(nodeId));

  nodes.forEach((node) => {
    const { width, height } = getNodeDimensions(node);
    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const { width, height } = getNodeDimensions(node);
    return {
      ...node,
      targetPosition: Position.Left as Position,
      sourcePosition: Position.Right as Position,
      position: {
        x: nodeWithPosition.x - width / 2,
        y: nodeWithPosition.y - height / 2,
      },
    };
  });
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

interface FlowBuilderProps {
  file: TranslateNowFile;
  selectedNode: 'file' | TranslateNowTask | null;
  onSelectFile: () => void;
  onSelectTask: (task: TranslateNowTask) => void;
  onAddTask: (type: 'convert' | 'import' | 'translation', parentTaskId: string | null) => void;
}

function FileNodeComponent({ data }: NodeProps<{ file: TranslateNowFile; onSelect: () => void }>) {
  const { file, onSelect } = data;
  const ext = file.name.split('.').pop() ?? '';
  const fileInfo = getFileInfoFromExtension(ext);
  const FileIcon = fileInfo?.icon ?? IconFileText;

  return (
    <div
      className={`${styles.reactFlowNode} ${styles.reactFlowNodeFile}`}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      role='button'
      tabIndex={0}
    >
      <Handle type='source' position={Position.Right} className={styles.reactFlowHandle} />
      <FileIcon size={24} />
      <div className={styles.reactFlowNodeContent}>
        <Text size='small' weight='medium' truncate>
          {file.name}
        </Text>
        <Text size='xsmall' color='gray'>
          {formatFileSize(file.file.size)}
        </Text>
      </div>
    </div>
  );
}

function TaskNodeComponent({
  data,
}: NodeProps<{
  task: TranslateNowTask;
  onSelect: () => void;
}>) {
  const { task, onSelect } = data;

  return (
    <div
      className={`${styles.reactFlowNode} ${styles.reactFlowNodeTask}`}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      role='button'
      tabIndex={0}
    >
      <Handle type='target' position={Position.Left} className={styles.reactFlowHandle} />
      <Handle type='source' position={Position.Right} className={styles.reactFlowHandle} />
      <Text size='small' weight='medium'>
        {task.type}
      </Text>
      <Text size='xsmall' color='gray'>
        {task.status}
      </Text>
    </div>
  );
}

function PlusNodeComponent({
  data,
}: NodeProps<{
  parentId: string;
  parentSource: 'file' | TranslateNowTask['type'];
  availableTypes: Array<'convert' | 'import' | 'translation'>;
  onAddTask: (type: 'convert' | 'import' | 'translation', parentTaskId: string | null) => void;
}>) {
  const { parentId, parentSource, availableTypes, onAddTask } = data;
  const parentTaskId = parentSource === 'file' ? null : parentId;

  return (
    <div className={`${styles.reactFlowNode} ${styles.reactFlowNodePlus}`}>
      <Handle type='target' position={Position.Left} className={styles.reactFlowHandle} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type='button'
            className={styles.plusNodeButton}
            onClick={(e) => e.stopPropagation()}
            aria-label='Add task'
          >
            <IconPlus size={18} stroke={2.5} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' variant='soft'>
          {availableTypes.map((type) => (
            <DropdownMenuItem
              key={type}
              onSelect={(e) => {
                e.preventDefault();
                onAddTask(type, parentTaskId);
              }}
            >
              + {type}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function FlowBuilder({ file, selectedNode, onSelectFile, onSelectTask, onAddTask }: FlowBuilderProps) {
  const nodeTypes: NodeTypes = useMemo(
    () => ({
      fileNode: FileNodeComponent,
      taskNode: TaskNodeComponent,
      plusNode: PlusNodeComponent,
    }),
    []
  );

  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const fileNode: Node = {
      id: 'file',
      type: 'fileNode',
      position: { x: 0, y: 0 },
      data: {
        file,
        onSelect: onSelectFile,
      },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    };
    nodes.push(fileNode);

    file.tasks.forEach((task) => {
      nodes.push({
        id: task.id,
        type: 'taskNode',
        position: { x: 0, y: 0 },
        data: {
          task,
          onSelect: () => onSelectTask(task),
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });

      const sourceId = task.parentTaskId ?? 'file';
      edges.push({
        id: `e-${sourceId}-${task.id}`,
        source: sourceId,
        target: task.id,
        type: 'smoothstep',
        animated: true,
        style: { stroke: 'var(--accent-9)' },
        markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent-9)' },
      });
    });

    // Add plus nodes at the end of chains that have no children and can have children
    const fileChildren = file.tasks.filter((t) => t.parentTaskId === null);
    const fileCanAdd = getAvailableNextTaskTypes('file', file).length > 0;
    if (fileCanAdd && fileChildren.length === 0) {
      const plusId = 'plus-file';
      nodes.push({
        id: plusId,
        type: 'plusNode',
        position: { x: 0, y: 0 },
        data: {
          parentId: 'file',
          parentSource: 'file' as const,
          availableTypes: getAvailableNextTaskTypes('file', file),
          onAddTask,
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });
      edges.push({
        id: `e-file-${plusId}`,
        source: 'file',
        target: plusId,
        type: 'smoothstep',
        animated: true,
        style: { stroke: 'var(--accent-9)' },
        markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent-9)' },
      });
    }

    file.tasks.forEach((task) => {
      const taskChildren = getTaskChildren(file.tasks, task.id);
      const taskCanAdd = getAvailableNextTaskTypes(task.type, file, task).length > 0;
      if (taskCanAdd && taskChildren.length === 0) {
        const plusId = `plus-${task.id}`;
        nodes.push({
          id: plusId,
          type: 'plusNode',
          position: { x: 0, y: 0 },
          data: {
            parentId: task.id,
            parentSource: task.type,
            availableTypes: getAvailableNextTaskTypes(task.type, file, task),
            onAddTask,
          },
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
        });
        edges.push({
          id: `e-${task.id}-${plusId}`,
          source: task.id,
          target: plusId,
          type: 'smoothstep',
          animated: true,
          style: { stroke: 'var(--accent-9)' },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent-9)' },
        });
      }
    });

    const layouted = getLayoutedElements(nodes, edges);
    return { initialNodes: layouted, initialEdges: edges };
  }, [file, onSelectFile, onSelectTask, onAddTask]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const prevStructureRef = useRef<string | null>(null);
  useEffect(() => {
    const structureKey = ['file', ...file.tasks.map((t) => t.id)].sort().join(',');
    if (prevStructureRef.current !== structureKey) {
      prevStructureRef.current = structureKey;
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
  }, [file.tasks, initialNodes, initialEdges, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (node.type === 'plusNode') return; // Plus nodes use dropdown
      if (node.id === 'file') onSelectFile();
      else {
        const task = file.tasks.find((t) => t.id === node.id);
        if (task) onSelectTask(task);
      }
    },
    [file.tasks, onSelectFile, onSelectTask]
  );

  const selectedNodeId =
    selectedNode === 'file' ? 'file' : selectedNode && 'id' in selectedNode ? selectedNode.id : null;

  return (
    <div className={styles.reactFlowContainer}>
      <ReactFlow
        nodes={nodes.map((n) => ({
          ...n,
          selected: n.id === selectedNodeId,
        }))}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        className={styles.reactFlow}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color='var(--gray-8)' />
        <Controls />
        <MiniMap nodeColor='var(--accent-9)' maskColor='var(--gray-3)' />
      </ReactFlow>
    </div>
  );
}
