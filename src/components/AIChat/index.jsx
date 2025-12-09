import { useState, useEffect, useRef } from 'react';
import { Paper, Typography, TextField, IconButton, Avatar, Box, Tooltip, Button, Chip } from '@mui/material';
import { Send, Close, SmartToy, LightbulbOutlined, Code, School, AutoAwesome } from '@mui/icons-material';
import AIProcessor from './AIProcessor';

const AIChat = ({ onClose }) => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      content: `¡Hola! 👋 Soy tu asistente de DevSolve. Estoy aquí para ayudarte con:

🚀 Generación de ideas para proyectos
📚 Explicaciones de conceptos de programación
✨ Sugerencias para resolver ejercicios
🎯 Guía sobre las funcionalidades de la plataforma

¿En qué puedo ayudarte hoy?`,
      suggestions: [
        '¿Cómo empiezo con POO en Java?',
        '¿Qué ejercicios me recomiendas?',
        'Necesito ideas para un proyecto'
      ]
    },
  ]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const aiProcessor = useRef(new AIProcessor());

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { type: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await aiProcessor.current.processMessage(input);
      
      setTimeout(() => {
        const botResponse = {
          type: 'bot',
          content: response.content,
          suggestions: response.suggestions
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
      }, 1000);
    } catch (error) {
      console.error('Error processing message:', error);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Paper
      elevation={3}
      className={`fixed transition-all duration-300 ease-in-out ${isExpanded ? 'bottom-0 right-0 w-full h-full' : 'bottom-4 right-4 w-full md:w-96 max-w-[calc(100vw-2rem)] h-[80vh] md:h-[600px]'} z-50`}
      style={{ backgroundColor: 'var(--surface)', maxHeight: isExpanded ? '100vh' : 'calc(100vh - 2rem)' }}
    >
      {/* Header */}
      <Box 
        className="p-4 border-b flex justify-between items-center" 
        style={{ 
          borderColor: 'var(--surface-container)',
          backgroundColor: 'var(--surface-container)'
        }}
      >
        <div className="flex items-center gap-3">
          <Avatar 
            style={{ 
              backgroundColor: 'var(--primary-light)',
              width: 40,
              height: 40
            }}
          >
            <SmartToy style={{ color: 'var(--primary)' }} />
          </Avatar>
          <div>
            <Typography 
              variant="subtitle1" 
              className="font-semibold"
              style={{ color: 'var(--text-on-surface)' }}
            >
              Asistente DevSolve
            </Typography>
            <Typography 
              variant="caption"
              style={{ color: 'var(--text-secondary)' }}
            >
              Siempre listo para ayudarte
            </Typography>
          </div>
        </div>
        <div className="flex gap-2">
          <Tooltip title="Información del Asistente" placement="bottom">
            <IconButton 
              onClick={() => setInput('¿Cuáles son las limitaciones actuales?')} 
              size="small"
              style={{ color: 'var(--primary)' }}
            >
              <LightbulbOutlined />
            </IconButton>
          </Tooltip>
          <IconButton 
            onClick={() => setIsExpanded(!isExpanded)} 
            size="small"
            style={{ color: 'var(--primary)' }}
          >
            <AutoAwesome />
          </IconButton>
          <IconButton 
            onClick={onClose} 
            size="small"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Close />
          </IconButton>
        </div>
      </Box>

      {/* Chat Messages */}
      <Box 
        className="overflow-y-auto px-2 md:px-4 py-4 md:py-6" 
        style={{ 
          height: 'calc(100% - 11rem)',
          backgroundColor: 'var(--surface)'
        }}
      >
        {messages.map((message, index) => (
          <Box
            key={index}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} mb-6`}
          >
            {message.type === 'bot' && (
              <Avatar 
                className="mr-2"
                style={{ 
                  backgroundColor: 'var(--primary-light)',
                  width: 32,
                  height: 32
                }}
              >
                <SmartToy style={{ color: 'var(--primary)', fontSize: 20 }} />
              </Avatar>
            )}
            <div className={`flex flex-col ${message.type === 'user' ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[75%]`}>
              <Box
                className={`rounded-2xl p-3 ${message.type === 'user' ? 'bg-primary text-white' : 'bg-surface-container'}`}
                style={{
                  backgroundColor: message.type === 'user' ? 'var(--primary)' : 'var(--surface-container)',
                  color: message.type === 'user' ? 'white' : 'var(--text-on-surface)',
                }}
              >
                <Typography 
                  variant="body1" 
                  style={{ 
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.5
                  }}
                >
                  {message.content}
                </Typography>
              </Box>

              {/* Sugerencias después del mensaje del bot */}
              {message.type === 'bot' && message.suggestions && (
                <Box className="mt-2 md:mt-3 flex flex-wrap gap-1 md:gap-2">
                  {message.suggestions.map((suggestion, idx) => (
                    <Chip
                      key={idx}
                      label={suggestion}
                      onClick={() => setInput(suggestion)}
                      style={{
                        backgroundColor: 'var(--surface-container)',
                        color: 'var(--primary)',
                        border: '1px solid var(--primary)',
                        cursor: 'pointer'
                      }}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </div>
          </Box>
        ))}
        {isTyping && (
          <Box className="flex items-center gap-2 mb-4">
            <Avatar 
              style={{ 
                backgroundColor: 'var(--primary-light)',
                width: 32,
                height: 32
              }}
            >
              <SmartToy style={{ color: 'var(--primary)', fontSize: 20 }} />
            </Avatar>
            <Box
              className="rounded-2xl p-3"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Typography style={{ color: 'var(--text-secondary)' }}>
                Escribiendo...
              </Typography>
            </Box>
          </Box>
        )}
        <div ref={chatEndRef} />
      </Box>

      {/* Input Area */}
      <Box 
        className="p-4 border-t" 
        style={{ 
          borderColor: 'var(--surface-container)',
          backgroundColor: 'var(--surface-container)'
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escribe tu pregunta aquí..."
          variant="outlined"
          size="small"
          InputProps={{
            style: {
              backgroundColor: 'var(--surface)',
              borderRadius: '1rem'
            },
            endAdornment: (
              <IconButton 
                onClick={handleSend} 
                disabled={!input.trim()}
                style={{ color: input.trim() ? 'var(--primary)' : 'var(--text-secondary)' }}
              >
                <Send />
              </IconButton>
            ),
          }}
        />
      </Box>
    </Paper>
  );
};

export default AIChat;