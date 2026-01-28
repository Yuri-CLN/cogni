'use client';

import dagre from '@dagrejs/dagre';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { AssignmentDetailsModal } from '@/components/Features';
import { Button, DataCell, Flex, StatusChip } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import type { AppData, Assignment } from '@/types/AppData';

interface WorkflowDiagramProps {
  assignments: Assignment[];
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void;
}

interface AssignmentNodeData {
  assignment: Assignment;
  appData: AppData;
  onNodeClick: () => void;
}

interface AssignmentNodeProps {
  data: AssignmentNodeData;
  targetPosition: Position;
  sourcePosition: Position;
}

// Dagre graph instance
const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const nodeWidth = 350;
const nodeHeight = 200; // Increased to accommodate DS components
const edgeStrokeWidth = 1.5; // Width of edges connecting nodes
const edgeMarkerWidth = 12; // Width of arrow markers at the end of edges
const edgeMarkerHeight = 12; // Height of arrow markers at the end of edges
// Color of background dots
// Options: 'var(--gray-6)', 'var(--gray-7)', 'var(--gray-8)' for solid colors
// Or use rgba directly: 'rgba(0, 24, 72, 0.22)' for semi-transparent (equivalent to --gray-a7)
const backgroundDotColor = 'var(--gray-11)';
const backgroundDotSize = 1; // Size of background dots
const backgroundDotGap = 20; // Gap between background dots

// Dagre layout function
const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  // Clear previous graph
  dagreGraph.nodes().forEach((nodeId) => dagreGraph.removeNode(nodeId));

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      // Dagre positions are center-center, adjust to top-left for React Flow
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: newNodes, edges };
};

// Helper function to get file extension
const getFileExtension = (fileName: string): string | undefined => {
  const lastDot = fileName.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === fileName.length - 1) return undefined;
  return fileName.slice(lastDot + 1).toLowerCase();
};

// Custom Assignment Node Component
const AssignmentNode = ({ data, targetPosition, sourcePosition }: AssignmentNodeProps) => {
  const assignment = data.assignment;
  const onNodeClick = data.onNodeClick;

  // Prepare file attachment data for DataCell
  const fileName = assignment.inbound_file?.file_name;
  const fileAttachment =
    fileName && assignment.inbound_file
      ? {
          id: assignment.inbound_resid ?? undefined,
          file_name: fileName,
          size: assignment.inbound_file.file_size,
          file_type: assignment.inbound_file.file_type,
          extension: getFileExtension(fileName),
        }
      : fileName
        ? {
            file_name: fileName,
            file_type: assignment.inbound_file?.file_type || undefined,
            extension: getFileExtension(fileName),
          }
        : null;

  return (
    <div
      className='project-workflow-diagram-node'
      title={assignment.title || 'Untitled Assignment'}
      onClick={onNodeClick}
    >
      {/* React Flow handles for connections */}
      <Handle
        type='target'
        position={targetPosition}
        className='project-workflow-diagram-node__handle project-workflow-diagram-node__handle--target'
        style={{
          background: 'var(--accent-9)',
          width: '8px',
          height: '8px',
          border: '2px solid white',
        }}
      />
      <Handle
        type='source'
        position={sourcePosition}
        className='project-workflow-diagram-node__handle project-workflow-diagram-node__handle--source'
        style={{
          background: 'var(--accent-9)',
          width: '8px',
          height: '8px',
          border: '2px solid white',
        }}
      />

      {/* Meta row: Source locale | Type | Target locale */}
      <Flex className='project-workflow-diagram-node__innerCard'>
        <Flex className='project-workflow-diagram-node__meta' align='center'>
          <DataCell
            type='typeAndLanguage'
            assignment={assignment}
            noWrapper
            size='xsmall'
            className='data-cell__type-and-language--grow'
          />
        </Flex>

        {/* File row: Source file badge */}
        {fileAttachment && (
          <Flex className='project-workflow-diagram-node__file' align='center'>
            <DataCell type='fileAttachments' value={fileAttachment} badgeSize='medium' noWrapper />
          </Flex>
        )}
      </Flex>

      {/* Header row: ID and Status */}
      <Flex
        className='project-workflow-diagram-node__header'
        align='center'
        justify='between'
        gap='2'
      >
        <DataCell
          type='id'
          value={assignment.id}
          size='2xsmall'
          noWrapper
          underlinedLink={true}
          onClick={(e) => {
            e.stopPropagation();
            onNodeClick();
          }}
        />
        <StatusChip
          entityType='assignment'
          status={assignment.custom_status || assignment.custom_status_label || assignment.status}
          label={assignment.custom_status_label || assignment.custom_status || undefined}
          size='small'
        />
      </Flex>
    </div>
  );
};

const WorkflowDiagramComponent: React.FC<WorkflowDiagramProps> = ({
  assignments,
  onAssignmentUpdate,
}) => {
  console.log('WorkflowDiagram: Received assignments:', assignments.length);
  console.log('WorkflowDiagram: Sample assignment resource_user:', assignments[0]?.resource_user);
  const { data } = useAppData();

  // Modal state for assignment details
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);

  // Layout direction state
  const [layoutDirection, setLayoutDirection] = useState<'TB' | 'LR'>('TB');

  // Handle node click
  const handleNodeClick = useCallback((assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setShowAssignmentModal(true);
  }, []);

  // Memoize nodeTypes to prevent recreation
  const nodeTypes = useMemo(
    (): NodeTypes => ({
      assignmentNode: (nodeProps: NodeProps) => {
        const assignment = (nodeProps.data as { assignment: Assignment }).assignment;
        return (
          <AssignmentNode
            data={{
              assignment,
              appData: data,
              onNodeClick: () => handleNodeClick(assignment),
            }}
            targetPosition={nodeProps.targetPosition as Position}
            sourcePosition={nodeProps.sourcePosition as Position}
          />
        );
      },
    }),
    [data, handleNodeClick],
  );

  // Build nodes and edges from assignments
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    console.log(
      'WorkflowDiagram: Recalculating nodes and edges for',
      assignments.length,
      'assignments',
    );
    // Create nodes for all assignments
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // First, create all nodes without positioning
    assignments.forEach((assignment) => {
      const isHorizontal = layoutDirection === 'LR';
      nodes.push({
        id: assignment.id.toString(),
        type: 'assignmentNode',
        position: { x: 0, y: 0 }, // Will be calculated by Dagre
        data: { assignment },
        sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
        targetPosition: isHorizontal ? Position.Left : Position.Top,
      });
    });

    // Create edges based on linked_ticketid
    assignments.forEach((assignment) => {
      if (assignment.linked_ticketid) {
        const targetExists = nodes.find((n) => n.id === assignment.linked_ticketid!.toString());
        const sourceExists = nodes.find((n) => n.id === assignment.id.toString());

        if (sourceExists && targetExists) {
          edges.push({
            id: `edge-${assignment.linked_ticketid}-${assignment.id}`,
            source: assignment.linked_ticketid.toString(),
            target: assignment.id.toString(),
            type: 'smoothstep',
            style: {
              stroke: 'var(--accent-9)',
              strokeWidth: edgeStrokeWidth,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: 'var(--accent-9)',
              width: edgeMarkerWidth,
              height: edgeMarkerHeight,
            },
            animated: true,
          });
        }
      }
    });

    // Create edges based on parameters.linked_assignments
    assignments.forEach((assignment) => {
      if (assignment.parameters) {
        try {
          interface AssignmentParameters {
            linked_assignments?: number[];
          }
          const parameters: AssignmentParameters =
            typeof assignment.parameters === 'string'
              ? (JSON.parse(assignment.parameters) as AssignmentParameters)
              : (assignment.parameters as AssignmentParameters);

          if (parameters.linked_assignments && Array.isArray(parameters.linked_assignments)) {
            parameters.linked_assignments.forEach((linkedAssignmentId: number) => {
              const sourceExists = nodes.find((n) => n.id === linkedAssignmentId.toString());
              const targetExists = nodes.find((n) => n.id === assignment.id.toString());

              if (sourceExists && targetExists) {
                edges.push({
                  id: `edge-params-${linkedAssignmentId}-${assignment.id}`,
                  source: linkedAssignmentId.toString(),
                  target: assignment.id.toString(),
                  type: 'smoothstep',
                  style: {
                    stroke: 'var(--accent-9)',
                    strokeWidth: edgeStrokeWidth,
                  },
                  markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: 'var(--accent-9)',
                    width: edgeMarkerWidth,
                    height: edgeMarkerHeight,
                  },
                  animated: true,
                });
              }
            });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          console.warn('Failed to parse parameters for assignment', assignment.id, errorMessage);
        }
      }
    });

    // Apply Dagre layout with current direction
    const layoutResult = getLayoutedElements(nodes, edges, layoutDirection);

    return { nodes: layoutResult.nodes, edges: layoutResult.edges };
  }, [assignments, layoutDirection]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes and edges when assignments change
  useEffect(() => {
    console.log('WorkflowDiagram: Updating nodes and edges due to assignment changes');
    console.log('WorkflowDiagram: New nodes count:', initialNodes.length);
    console.log('WorkflowDiagram: New edges count:', initialEdges.length);
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Layout direction handler
  const onLayout = useCallback(
    (direction: 'TB' | 'LR') => {
      setLayoutDirection(direction);
      const layoutResult = getLayoutedElements(nodes, edges, direction);
      setNodes([...layoutResult.nodes]);
      setEdges([...layoutResult.edges]);
    },
    [nodes, edges, setNodes, setEdges],
  );

  const onConnect = useCallback(() => {
    // Disable connections in read-only mode
  }, []);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{
          padding: 0.2,
        }}
        style={{
          backgroundColor: 'var(--gray-2)', // Changed to grey to match container
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={backgroundDotGap}
          size={backgroundDotSize}
          color={backgroundDotColor}
        />
        <Controls />
        <MiniMap />

        {/* Layout direction controls */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            zIndex: 4,
            display: 'flex',
            gap: '8px',
          }}
        >
          <Button onClick={() => onLayout('TB')} size='small'>
            Vertical Layout
          </Button>
          <Button onClick={() => onLayout('LR')} size='small'>
            Horizontal Layout
          </Button>
        </div>
      </ReactFlow>
      {selectedAssignment && (
        <AssignmentDetailsModal
          assignment={selectedAssignment}
          isOpen={showAssignmentModal}
          onClose={() => {
            setShowAssignmentModal(false);
            setSelectedAssignment(null);
          }}
          onAssignmentUpdate={(updatedAssignment) => {
            console.log('WorkflowDiagram: Assignment updated, calling parent callback');
            setShowAssignmentModal(false);
            setSelectedAssignment(null);
            // Call parent callback to refresh assignments from cache
            if (onAssignmentUpdate) {
              console.log('WorkflowDiagram: Calling onAssignmentUpdate callback');
              onAssignmentUpdate(updatedAssignment);
            } else {
              console.log('WorkflowDiagram: No onAssignmentUpdate callback provided');
            }
          }}
        />
      )}
    </div>
  );
};

export default WorkflowDiagramComponent;
export { WorkflowDiagramComponent as WorkflowDiagram };
