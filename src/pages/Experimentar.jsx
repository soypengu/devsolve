import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType
} from 'reactflow';
import { Box, Paper, Typography, Drawer, List, ListItem, ListItemText, Button, useTheme, useMediaQuery } from '@mui/material';
import 'reactflow/dist/style.css';
import './Experimentar.css';

// Ejemplos predefinidos de código
const codeExamples = [
  {
    title: 'Hola Mundo',
    nodes: [
      { id: '1', type: 'input', data: { label: 'Inicio' }, position: { x: 250, y: 25 } },
      { id: '2', type: 'output', data: { content: '"¡Hola Mundo!"' }, position: { x: 250, y: 125 } }
    ],
    edges: [{ id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true }]
  },
  {
    title: 'Calculadora Simple',
    nodes: [
      { id: '1', type: 'input', data: { label: 'Inicio' }, position: { x: 250, y: 25 } },
      { id: '2', type: 'variable', data: { type: 'int', name: 'num1', value: '10' }, position: { x: 250, y: 125 } },
      { id: '3', type: 'variable', data: { type: 'int', name: 'num2', value: '5' }, position: { x: 250, y: 225 } },
      { id: '4', type: 'variable', data: { type: 'int', name: 'resultado', value: 'num1 + num2' }, position: { x: 250, y: 325 } },
      { id: '5', type: 'output', data: { content: '"Resultado: " + resultado' }, position: { x: 250, y: 425 } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true },
      { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', animated: true },
      { id: 'e3-4', source: '3', target: '4', type: 'smoothstep', animated: true },
      { id: 'e4-5', source: '4', target: '5', type: 'smoothstep', animated: true }
    ]
  },
  {
    title: 'Bucle For Simple',
    nodes: [
      { id: '1', type: 'input', data: { label: 'Inicio' }, position: { x: 250, y: 25 } },
      { id: '2', type: 'loop', data: { loopType: 'for', condition: 'int i = 0; i < 5; i++' }, position: { x: 250, y: 125 } },
      { id: '3', type: 'output', data: { content: '"Iteración: " + i' }, position: { x: 250, y: 225 } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true },
      { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', animated: true }
    ]
  },
  {
    title: 'Condicional If',
    nodes: [
      { id: '1', type: 'input', data: { label: 'Inicio' }, position: { x: 250, y: 25 } },
      { id: '2', type: 'variable', data: { type: 'int', name: 'edad', value: '18' }, position: { x: 250, y: 125 } },
      { id: '3', type: 'condition', data: { condition: 'edad >= 18' }, position: { x: 250, y: 225 } },
      { id: '4', type: 'output', data: { content: '"Eres mayor de edad"' }, position: { x: 250, y: 325 } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true },
      { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', animated: true },
      { id: 'e3-4', source: '3', target: '4', type: 'smoothstep', animated: true }
    ]
  },
  {
    title: 'Método Simple',
    nodes: [
      { id: '1', type: 'input', data: { label: 'Inicio' }, position: { x: 250, y: 25 } },
      { id: '2', type: 'method', data: { returnType: 'String', name: 'saludar', params: 'String nombre' }, position: { x: 250, y: 125 } },
      { id: '3', type: 'output', data: { content: '"¡Hola " + nombre + "!"' }, position: { x: 250, y: 225 } }
    ],
    edges: [
      { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', animated: true },
      { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', animated: true }
    ]
  }
];

const initialNodes = codeExamples[0].nodes;
const initialEdges = codeExamples[0].edges.map(edge => ({
  ...edge,
  style: { stroke: '#fff' },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 20,
    height: 20,
    color: '#fff',
  },
}));

const nodeTypes = {
  output: ({ data, id, isConnectable, selected }) => {
    const [localContent, setLocalContent] = useState(data.content || '"Texto a imprimir"');
    const [isEditing, setIsEditing] = useState(false);
    
    const handleInputChange = (e) => {
      const newValue = e.target.value;
      // Permitir la concatenación de strings y variables usando el operador +
      const processedValue = newValue.replace(/\s*\+\s*/g, ' + ');
      setLocalContent(processedValue);
      data.content = processedValue;
      handleNodeDataChange(id, { ...data });
    };

    const handleDoubleClick = () => {
      setIsEditing(true);
    };

    const handleBlur = () => {
      setIsEditing(false);
    };

    return (
      <div className={`react-flow__node-output drag-handle ${selected ? 'selected' : ''}`}>
        <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold' }}>System.out.println()</Typography>
        <Box 
          sx={{ 
            mt: 1, 
            p: 1, 
            bgcolor: 'rgba(255,255,255,0.1)', 
            borderRadius: 1,
            cursor: 'text'
          }}
          onDoubleClick={handleDoubleClick}
        >
          <input
            type="text"
            value={localContent}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Texto a imprimir (doble clic para editar)"
            className="node-input"
            readOnly={!isEditing}
            style={{
              cursor: isEditing ? 'text' : 'pointer',
              backgroundColor: isEditing ? 'rgba(255,255,255,0.2)' : 'transparent'
            }}
          />
        </Box>
      </div>
    );
  },
  variable: ({ data, id, isConnectable }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [localType, setLocalType] = useState(data.type || 'int');
    const [localName, setLocalName] = useState(data.name || 'variable');
    const [localValue, setLocalValue] = useState(data.value || '0');

    const handleTypeChange = (e) => {
      const newType = e.target.value;
      setLocalType(newType);
      handleNodeDataChange(id, { ...data, type: newType });
    };

    const handleNameChange = (e) => {
      const newName = e.target.value;
      setLocalName(newName);
      handleNodeDataChange(id, { ...data, name: newName });
    };

    const handleValueChange = (e) => {
      const newValue = e.target.value;
      // Permitir operaciones y concatenaciones
      const processedValue = newValue.replace(/\s*([+\-*\/])\s*/g, ' $1 ');
      setLocalValue(processedValue);
      handleNodeDataChange(id, { ...data, value: processedValue });
    };

    const handleDoubleClick = () => {
      setIsEditing(true);
    };

    const handleBlur = () => {
      setIsEditing(false);
    };

    return (
      <div className="react-flow__node-variable drag-handle" onDoubleClick={handleDoubleClick}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <select
            value={localType}
            onChange={handleTypeChange}
            style={{
              width: '80px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.2)',
              padding: '4px',
              borderRadius: '4px'
            }}
          >
            <option value="int">int</option>
            <option value="double">double</option>
            <option value="String">String</option>
            <option value="boolean">boolean</option>
          </select>
          <input
            type="text"
            value={localName}
            onChange={handleNameChange}
            onBlur={handleBlur}
            placeholder="nombre"
            readOnly={!isEditing}
            style={{
              cursor: isEditing ? 'text' : 'pointer',
              backgroundColor: isEditing ? 'rgba(255,255,255,0.2)' : 'transparent'
            }}
          />
        </Box>
        <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
          <input
            type="text"
            value={localValue}
            onChange={handleValueChange}
            onBlur={handleBlur}
            placeholder="valor"
            readOnly={!isEditing}
            style={{
              cursor: isEditing ? 'text' : 'pointer',
              backgroundColor: isEditing ? 'rgba(255,255,255,0.2)' : 'transparent',
              width: '100%'
            }}
          />
        </Box>
      </div>
    );
  },
  condition: ({ data, id, isConnectable }) => (
    <div className="react-flow__node-condition drag-handle">
      <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 'bold' }}>if</Typography>
      <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
        <input
          type="text"
          value={data.condition || 'condición'}
          onChange={(e) => handleNodeDataChange(id, { ...data, condition: e.target.value })}
          placeholder="condición"
        />
      </Box>
    </div>
  ),
  loop: ({ data, id, isConnectable }) => (
    <div className="react-flow__node-loop drag-handle">
      <select
        value={data.loopType || 'for'}
        onChange={(e) => handleNodeDataChange(id, { ...data, loopType: e.target.value })}
        style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '4px' }}
      >
        <option value="for">for</option>
        <option value="while">while</option>
        <option value="do-while">do-while</option>
      </select>
      <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
        <input
          type="text"
          value={data.condition || 'int i = 0; i < n; i++'}
          onChange={(e) => handleNodeDataChange(id, { ...data, condition: e.target.value })}
          placeholder="condición"
        />
      </Box>
    </div>
  ),
  method: ({ data, id, isConnectable }) => (
    <div className="react-flow__node-method drag-handle">
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <input
          type="text"
          value={data.returnType || 'void'}
          onChange={(e) => handleNodeDataChange(id, { ...data, returnType: e.target.value })}
          style={{ width: '60px' }}
        />
        <input
          type="text"
          value={data.name || 'método'}
          onChange={(e) => handleNodeDataChange(id, { ...data, name: e.target.value })}
          placeholder="nombre"
        />
      </Box>
      <Box sx={{ mt: 1, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
        <input
          type="text"
          value={data.params || ''}
          onChange={(e) => handleNodeDataChange(id, { ...data, params: e.target.value })}
          placeholder="parámetros"
        />
      </Box>
    </div>
  ),
};

const Experimentar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedExample, setSelectedExample] = useState(0);

  const loadExample = (index) => {
    const example = codeExamples[index];
    setNodes(example.nodes);
    setEdges(example.edges.map(edge => ({
      ...edge,
      style: { stroke: '#fff' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#fff',
      },
    })));
    setSelectedExample(index);
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      const blockData = JSON.parse(event.dataTransfer.getData('application/blockdata'));
      
      if (!type) return;

      // Obtener la posición del cursor relativa al área de trabajo
      const bounds = reactFlowWrapper.current?.getBoundingClientRect() || 
                    document.querySelector('.react-flow')?.getBoundingClientRect();
      
      if (!bounds) return;

      let position;
      if (reactFlowInstance) {
        // Calcular la posición vertical basada en los nodos existentes
        // Obtener los nodos existentes y calcular la posición vertical óptima
        const existingNodes = reactFlowInstance.getNodes();
        let maxY = 25; // Posición Y inicial
        
        existingNodes.forEach(node => {
          const nodeBottom = node.position.y + 100; // Altura aproximada del nodo
          if (nodeBottom > maxY) {
            maxY = nodeBottom;
          }
        });

        position = reactFlowInstance.project({
          x: 250, // Mantener una posición X fija para alineación
          y: maxY + 50, // Añadir espacio entre nodos
        });

        // Encontrar el nodo más cercano para la conexión automática usando los nodos ya obtenidos
        const dropPoint = { x: position.x, y: position.y };
        let closestNode = null;
        let minDistance = 100; // Distancia máxima para la conexión automática

        existingNodes.forEach(node => {
          const distance = Math.sqrt(
            Math.pow(node.position.x - dropPoint.x, 2) +
            Math.pow(node.position.y - dropPoint.y, 2)
          );

          if (distance < minDistance) {
            minDistance = distance;
            closestNode = node;
          }
        });

        // Ajustar la posición para alinear con el nodo más cercano
        if (closestNode) {
          position.x = closestNode.position.x;
          position.y = closestNode.position.y + 100; // Colocar debajo del nodo más cercano
        }
      } else {
        position = {
          x: event.clientX - bounds.left,
          y: event.clientY - bounds.top
        };
      }
      
      const newNode = {
        id: String(Date.now()),
        type,
        position,
        data: blockData,
        style: {
          opacity: 1,
          transition: 'all 0.3s ease'
        },
        dragHandle: '.drag-handle'
      };

      // Crear una conexión automática con el nodo más cercano
      const newNodes = nodes.concat(newNode);
      setNodes(newNodes);

      if (closestNode) {
        const newEdge = {
          id: `e${closestNode.id}-${newNode.id}`,
          source: closestNode.id,
          target: newNode.id,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#fff' },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#fff',
          },
        };
        setEdges((eds) => eds.concat(newEdge));
      }

    
      
      setNodes((nds) => nds.concat(newNode));
      setIsDragging(false);
    },
    [reactFlowInstance]
  );

  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [openSection, setOpenSection] = useState('examples'); // Estado para controlar qué sección está abierta
  const [hoveredBlock, setHoveredBlock] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [isError, setIsError] = useState(false);

  const handleContextMenu = (event, node) => {
    event.preventDefault();
    setContextMenu({
      mouseX: event.clientX,
      mouseY: event.clientY,
      nodeId: node.id
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenu(null);
  };

  const handleDeleteNode = () => {
    if (contextMenu) {
      setNodes((nds) => nds.filter((node) => node.id !== contextMenu.nodeId));
      setEdges((eds) => eds.filter(
        (edge) => edge.source !== contextMenu.nodeId && edge.target !== contextMenu.nodeId
      ));
      handleCloseContextMenu();
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };
  
  const onConnect = useCallback((params) => {
    const sourceNode = nodes.find(node => node.id === params.source);
    const targetNode = nodes.find(node => node.id === params.target);
    
    if (sourceNode && targetNode) {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#fff' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#fff',
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    }
  }, [nodes, setEdges]);

  const setNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: newData } : node
      )
    );
  }, [setNodes]);

  const handleNodeDataChange = useCallback((nodeId, newData) => {
    setNodeData(nodeId, newData);
  }, [setNodeData]);

  const onDragStart = (event, nodeType, blockData) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/blockdata', JSON.stringify(blockData));
    event.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  const evaluateExpression = (expression, variables) => {
    try {
      // Reemplazar variables con sus valores
      let evaluatedExpression = expression;
      Object.entries(variables).forEach(([name, value]) => {
        const regex = new RegExp(name, 'g');
        if (typeof value === 'string' && !value.startsWith('"') && !value.startsWith('\'')) {
          evaluatedExpression = evaluatedExpression.replace(regex, `"${value}"`);
        } else {
          evaluatedExpression = evaluatedExpression.replace(regex, value);
        }
      });

      // Evaluar la expresión
      return eval(evaluatedExpression);
    } catch (error) {
      console.error('Error al evaluar la expresión:', error);
      return expression; // Devolver la expresión original si hay un error
    }
  };

  const generateCode = () => {
    try {
      // Validar que haya al menos un nodo
      if (nodes.length === 0) {
        throw new Error('No hay bloques en el área de trabajo.');
      }

      // Validar conexiones
      const nodesWithoutConnections = nodes.filter(node => 
        !edges.some(edge => edge.source === node.id || edge.target === node.id)
      );

      if (nodesWithoutConnections.length > 0) {
        throw new Error('Hay bloques sin conectar. Asegúrate de que todos los bloques estén conectados.');
      }

      // Almacenar variables y sus valores
      const variables = {};
      
      // Primera pasada: recopilar todas las variables
      nodes.forEach(node => {
        if (node.type === 'variable') {
          variables[node.data.name] = node.data.value;
        }
      });

      // Generar código basado en los nodos y conexiones
      let code = '';
      nodes.forEach(node => {
        switch (node.type) {
          case 'output':
            // Evaluar el contenido antes de imprimirlo
            const evaluatedContent = evaluateExpression(node.data.content, variables);
            code += `System.out.println(${evaluatedContent});
`;
            break;
          case 'variable':
            // Evaluar el valor de la variable
            const evaluatedValue = evaluateExpression(node.data.value, variables);
            variables[node.data.name] = evaluatedValue;
            code += `${node.data.type} ${node.data.name} = ${evaluatedValue};
`;
            break;
          case 'condition':
            const evaluatedCondition = evaluateExpression(node.data.condition, variables);
            code += `if (${evaluatedCondition}) {
  // Código dentro del if
}
`;
            break;
          case 'loop':
            if (node.data.loopType === 'for') {
              code += `for (${node.data.condition}) {
  // Código dentro del for
}
`;
            } else if (node.data.loopType === 'while') {
              const evaluatedLoopCondition = evaluateExpression(node.data.condition, variables);
              code += `while (${evaluatedLoopCondition}) {
  // Código dentro del while
}
`;
            }
            break;
          case 'method':
            code += `${node.data.returnType} ${node.data.name}(${node.data.params}) {
  // Código del método
}
`;
            break;
        }
      });


      setTerminalOutput(code);
      setIsError(false);
    } catch (error) {
      setTerminalOutput(error.message);
      setIsError(true);
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {contextMenu && (
        <Paper
          sx={{
            position: 'fixed',
            top: contextMenu.mouseY,
            left: contextMenu.mouseX,
            zIndex: 1000,
          }}
        >
          <List>
            <ListItem button onClick={handleDeleteNode}>
              <ListItemText primary="Eliminar" />
            </ListItem>
          </List>
        </Paper>
      )}
      {/* Menú superior móvil */}
      {isMobile && (
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: 2,
          backgroundColor: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 1100
        }}>
          <Typography variant="h6" sx={{ color: 'var(--text-primary)' }}>
            Editor de Java
          </Typography>
          <Button
            variant="contained"
            onClick={toggleMobileMenu}
            sx={{
              backgroundColor: 'var(--primary)',
              '&:hover': { backgroundColor: 'var(--primary-hover)' }
            }}
          >
            {mobileMenuOpen ? 'Cerrar' : 'Bloques'}
          </Button>
        </Box>
      )}
      <Box sx={{ flex: 1, display: 'flex' }}>
        {/* Panel lateral de bloques */}
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileMenuOpen : true}
          onClose={toggleMobileMenu}
          sx={{
            width: 260,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 260,
              boxSizing: 'border-box',
              backgroundColor: 'var(--surface)',
              borderRight: '1px solid var(--border)',
              height: '100%',
              overflowY: 'auto',
              position: 'relative',
              zIndex: 1200,
              paddingTop: 2,
              '& .MuiList-root': {
                padding: 1,
              },
              '& .MuiListItem-root': {
                marginBottom: 1,
                borderRadius: 1,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'var(--surface-variant-hover)',
                  transform: 'translateX(4px)',
                },
              },
            },
          }}
        >
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2, height: '100%', overflow: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'var(--text-primary)', textAlign: 'center' }}>
              Bloques de Java
            </Typography>
            
            {/* Secciones colapsables */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {/* Ejemplos de Código */}
              <Paper 
                sx={{
                  bgcolor: 'var(--surface-variant)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                <Button
                  fullWidth
                  onClick={() => setOpenSection(openSection === 'examples' ? null : 'examples')}
                  sx={{
                    p: 2,
                    justifyContent: 'flex-start',
                    color: 'var(--text-primary)',
                    textTransform: 'none',
                    borderRadius: '8px 8px 0 0'
                  }}
                >
                  <Typography variant="subtitle1">Ejemplos de Código</Typography>
                </Button>
                <Box
                  sx={{
                    maxHeight: openSection === 'examples' ? '300px' : '0px',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <List sx={{ bgcolor: 'var(--surface-container)', p: 1 }}>
                    {codeExamples.map((example, index) => (
                      <ListItem
                        key={example.title}
                        button
                        selected={selectedExample === index}
                        onClick={() => loadExample(index)}
                        sx={{
                          borderRadius: 1,
                          mb: 0.5,
                          '&.Mui-selected': {
                            bgcolor: 'var(--primary)',
                            '&:hover': {
                              bgcolor: 'var(--primary-hover)'
                            }
                          }
                        }}
                      >
                        <ListItemText primary={example.title} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Paper>
            
              {/* Sección de Variables */}
              <Paper 
                sx={{
                  bgcolor: 'var(--surface-variant)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                <Button
                  fullWidth
                  onClick={() => setOpenSection(openSection === 'variables' ? null : 'variables')}
                  sx={{
                    p: 2,
                    justifyContent: 'flex-start',
                    color: 'var(--text-primary)',
                    textTransform: 'none',
                    borderRadius: '8px 8px 0 0'
                  }}
                >
                  <Typography variant="subtitle1">Variables</Typography>
                </Button>
                <Box
                  sx={{
                    maxHeight: openSection === 'variables' ? '300px' : '0px',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    p: openSection === 'variables' ? 2 : 0
                  }}
                >
                  <List sx={{ bgcolor: 'var(--surface-container)', borderRadius: 1 }}>
                    <ListItem button>
                      <ListItemText primary="int" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="String" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="boolean" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="double" />
                    </ListItem>
                  </List>
                </Box>
              </Paper>

              {/* Sección de Control */}
              <Paper 
                sx={{
                  bgcolor: 'var(--surface-variant)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                <Button
                  fullWidth
                  onClick={() => setOpenSection(openSection === 'control' ? null : 'control')}
                  sx={{
                    p: 2,
                    justifyContent: 'flex-start',
                    color: 'var(--text-primary)',
                    textTransform: 'none',
                    borderRadius: '8px 8px 0 0'
                  }}
                >
                  <Typography variant="subtitle1">Control</Typography>
                </Button>
                <Box
                  sx={{
                    maxHeight: openSection === 'control' ? '300px' : '0px',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    p: openSection === 'control' ? 2 : 0
                  }}
                >
                  <List sx={{ bgcolor: 'var(--surface-container)', borderRadius: 1 }}>
                    <ListItem button>
                      <ListItemText primary="if" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="for" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="while" />
                    </ListItem>
                    <ListItem button>
                      <ListItemText primary="do-while" />
                    </ListItem>
                  </List>
                </Box>
              </Paper>

              {/* Secciones de bloques */}
              {[
                { title: 'Entrada/Salida', color: '#4a6cd4', blocks: [
                  { label: 'Scanner (Leer)', type: 'input', data: { label: 'Scanner', description: 'Lee un valor del usuario' }},
                  { label: 'System.out.println', type: 'output', data: { label: 'Imprimir', description: 'Muestra un valor en pantalla' }}
                ]},
                { title: 'Variables', color: '#ff6680', blocks: [
                  { label: 'int', type: 'variable', data: { type: 'int', name: 'numero', value: '0' }},
                  { label: 'String', type: 'variable', data: { type: 'String', name: 'texto', value: '""' }},
                  { label: 'boolean', type: 'variable', data: { type: 'boolean', name: 'condicion', value: 'true' }},
                  { label: 'double', type: 'variable', data: { type: 'double', name: 'decimal', value: '0.0' }}
                ]},
                { title: 'Control', color: '#ffab19', blocks: [
                  { label: 'if', type: 'condition', data: { condition: 'condición', content: '// código' }},
                  { label: 'if-else', type: 'condition', data: { condition: 'condición', content: '// código if\n// código else' }},
                  { label: 'while', type: 'loop', data: { loopType: 'while', condition: 'condición' }},
                  { label: 'for', type: 'loop', data: { loopType: 'for', condition: 'int i = 0; i < n; i++' }}
                ]},
                { title: 'Métodos', color: '#8a55d7', blocks: [
                  { label: 'Método void', type: 'method', data: { returnType: 'void', name: 'miMetodo', params: '' }},
                  { label: 'Método con retorno', type: 'method', data: { returnType: 'int', name: 'calcular', params: 'int x, int y' }}
                ]}
              ].map((category) => (
                <Box key={category.title} sx={{ mb: 3 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      mb: 1,
                      p: 1,
                      color: 'white',
                      backgroundColor: category.color,
                      borderRadius: 1,
                      fontWeight: 'bold'
                    }}
                  >
                    {category.title}
                  </Typography>
                  <List>
                    {category.blocks.map((block) => (
                      <ListItem
                        key={block.label}
                        button
                        draggable
                        onDragStart={(e) => onDragStart(e, block.type, block.data)}
                        onMouseEnter={() => setHoveredBlock(block.label)}
                        onMouseLeave={() => setHoveredBlock(null)}
                        sx={{
                          backgroundColor: 'var(--surface-variant)',
                          mb: 1,
                          borderRadius: 1,
                          transform: hoveredBlock === block.label ? 'scale(1.02)' : 'scale(1)',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            backgroundColor: 'var(--surface-variant-hover)'
                          }
                        }}
                      >
                        <ListItemText
                          primary={block.label}
                          secondary={block.data.description}
                          sx={{ color: 'var(--text-on-surface-variant)' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              ))}
            </Box>

          </Box>
        </Drawer>

        {/* Área de trabajo */}
        <Box sx={{ flex: 1, height: '100%', position: 'relative' }}>
          <Paper
            elevation={0}
            sx={{
              height: '100%',
              backgroundColor: 'var(--surface-container)',
              borderRadius: 0,
              position: 'relative'
            }}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              onNodeContextMenu={handleContextMenu}
              onClick={handleCloseContextMenu}
              fitView
              snapToGrid
              snapGrid={[15, 15]}
            >
              <Background variant="dots" gap={15} size={1} />
              <Controls />
              <MiniMap />
            </ReactFlow>

            {/* Barra de herramientas inferior */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '200px',
                backgroundColor: 'rgba(0, 0, 0, 0.9)',
                borderTop: '2px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                p: 2
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ color: 'white' }}>
                  Terminal
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => {
                      setNodes(initialNodes);
                      setEdges(initialEdges);
                      setTerminalOutput('');
                      setIsError(false);
                    }}
                  >
                    Reiniciar
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={generateCode}
                  >
                    Generar Código
                  </Button>
                </Box>
              </Box>
              <Paper
                sx={{
                  flex: 1,
                  backgroundColor: 'black',
                  p: 2,
                  overflowY: 'auto',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  color: isError ? '#ff6b6b' : '#4ade80',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {terminalOutput || 'El resultado de tu código aparecerá aquí...'}
              </Paper>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default Experimentar;