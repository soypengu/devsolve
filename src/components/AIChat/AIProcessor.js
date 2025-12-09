// Procesador de IA para el chatbot

class AIProcessor {
  constructor() {
    this.context = {
      programming: new Set(['java', 'javascript', 'python', 'poo', 'programación', 'código', 'desarrollo', 'aprender', 'enseñar']),
      exercises: new Set(['ejercicio', 'práctica', 'tarea', 'problema', 'desafío', 'ayuda', 'ejemplo']),
      projects: new Set(['proyecto', 'idea', 'aplicación', 'sistema', 'desarrollo', 'crear', 'implementar']),
      platform: new Set(['devsolve', 'plataforma', 'tutorial', 'guía', 'ayuda', 'información', 'funciona']),
      casual: new Set(['hola', 'buenos días', 'buenas tardes', 'buenas noches', 'gracias', 'adiós', 'chao']),
      info: new Set(['información', 'acerca', 'sobre', 'versión', 'beta', 'prueba', 'limitaciones'])
    };

    this.responses = {
      info: {
        title: 'Información del Sistema',
        responses: [
          {
            keywords: ['información', 'acerca', 'sobre', 'versión', 'beta', 'prueba', 'limitaciones'],
            content: `ℹ️ Información Importante sobre el Asistente

🔬 Este es un chatbot en versión BETA que está en fase de pruebas y desarrollo continuo.

Limitaciones actuales:
1. 🎯 Puede que algunas preguntas no reciban una respuesta precisa
2. 🔄 El contexto de la conversación es limitado
3. 📝 Las respuestas están pre-programadas
4. ⚡ Puede haber retrasos en las respuestas

Estamos trabajando constantemente para mejorar la experiencia. ¡Gracias por tu comprensión! 🙏

¿En qué puedo ayudarte hoy?`,
            suggestions: [
              '¿Qué puedes hacer?',
              '¿Cómo funcionas?',
              'Muéstrame un ejemplo'
            ]
          }
        ]
      },
      casual: {
        title: 'Conversación Casual',
        responses: [
          {
            keywords: ['hola', 'buenos días', 'buenas tardes', 'buenas noches'],
            content: `¡Hola! 👋 ¡Qué gusto saludarte! ¿En qué puedo ayudarte hoy?

¿Te gustaría:
🚀 Aprender algo nuevo?
💡 Resolver algún ejercicio?
🔧 Trabajar en un proyecto?
🎯 Conocer más sobre DevSolve?`,
            suggestions: [
              '¿Qué puedo aprender hoy?',
              'Necesito ayuda con un ejercicio',
              'Cuéntame sobre DevSolve'
            ]
          },
          {
            keywords: ['gracias', 'adiós', 'chao'],
            content: `¡Ha sido un placer ayudarte! 😊 Si necesitas algo más, no dudes en preguntarme. ¡Hasta pronto! 👋`,
            suggestions: [
              '¡Hola de nuevo!',
              'Necesito más ayuda',
              'Tengo otra pregunta'
            ]
          }
        ]
      },
      programming: {
        title: 'Programación y Conceptos',
        responses: [
          {
            keywords: ['java', 'poo'],
            content: `¡Excelente pregunta sobre Java y POO! 🚀

La Programación Orientada a Objetos es fundamental en Java. Aquí tienes los conceptos principales:

1. 📦 Clases y Objetos
   - Una clase es un plano para crear objetos
   - Los objetos son instancias de una clase

2. 🔄 Herencia
   - Permite que las clases hereden propiedades
   - Facilita la reutilización de código

3. 🔒 Encapsulamiento
   - Protege los datos dentro de la clase
   - Usa getters y setters para acceder

4. 🔄 Polimorfismo
   - Permite que los objetos tomen diferentes formas
   - Mejora la flexibilidad del código

¿Te gustaría profundizar en alguno de estos temas?`,
            suggestions: [
              'Explícame más sobre herencia',
              '¿Cómo funciona el encapsulamiento?',
              'Dame un ejemplo de polimorfismo'
            ]
          },
          {
            keywords: ['javascript', 'web'],
            content: `¡Hablemos de Desarrollo Web con JavaScript! 🌐

Conceptos fundamentales:

1. 📝 Sintaxis Básica
   - Variables y tipos de datos
   - Funciones y eventos

2. 🎨 DOM Manipulation
   - Selección de elementos
   - Modificación del contenido

3. 🔄 Asincronía
   - Promesas
   - Async/Await

4. 📦 Frameworks
   - React
   - Vue.js

¿Qué aspecto te interesa explorar más?`,
            suggestions: [
              'Cuéntame sobre las promesas',
              '¿Cómo funciona el DOM?',
              'Quiero aprender React'
            ]
          }
        ]
      },
      exercises: {
        title: 'Ejercicios y Prácticas',
        responses: [
          {
            keywords: ['principiante', 'básico'],
            content: `¡Comencemos con ejercicios básicos! 🎯

Te sugiero estos ejercicios para practicar:

1. 🔢 Calculadora Simple
   - Operaciones básicas
   - Interfaz de usuario

2. 📝 Lista de Tareas
   - Agregar/eliminar tareas
   - Almacenamiento local

3. 🎮 Juego de Preguntas
   - Múltiple opción
   - Sistema de puntuación

¿Cuál te gustaría intentar primero?`,
            suggestions: [
              'Ayúdame con la calculadora',
              'Cómo hacer una lista de tareas',
              'Quiero hacer el juego de preguntas'
            ]
          },
          {
            keywords: ['avanzado', 'proyecto'],
            content: `¡Excelente iniciativa! 💪 Aquí tienes ejercicios más desafiantes:

1. 🌐 API REST
   - CRUD completo
   - Autenticación

2. 📊 Dashboard de Datos
   - Visualización
   - Filtros dinámicos

3. 🔐 Sistema de Usuarios
   - Registro/Login
   - Roles y permisos

¿Cuál de estos proyectos te interesa más?`,
            suggestions: [
              'Cómo crear una API REST',
              'Ayuda con el dashboard',
              'Implementar autenticación'
            ]
          }
        ]
      },
      projects: {
        title: 'Ideas de Proyectos',
        responses: [
          {
            keywords: ['web', 'aplicación'],
            content: `¡Grandes ideas para proyectos web! 🚀

1. 📱 Red Social Simple
   - Perfiles de usuario
   - Sistema de posts
   - Interacciones básicas

2. 🛒 E-commerce
   - Catálogo de productos
   - Carrito de compras
   - Proceso de pago

3. 📊 Dashboard Analytics
   - Gráficos interactivos
   - Filtros de datos
   - Reportes

¿Cuál de estos proyectos te gustaría desarrollar?`,
            suggestions: [
              'Cómo empezar la red social',
              'Ayuda con el e-commerce',
              'Crear dashboard interactivo'
            ]
          },
          {
            keywords: ['juego', 'entretenimiento'],
            content: `¡Desarrollemos un juego divertido! 🎮

1. 🎲 Juego de Memoria
   - Tarjetas volteables
   - Sistema de puntuación
   - Niveles de dificultad

2. ❌⭕ Tres en Raya
   - Tablero interactivo
   - Modo vs CPU
   - Estadísticas

3. 🐍 Snake Game
   - Control con teclado
   - Colisiones
   - High scores

¿Qué tipo de juego te gustaría crear?`,
            suggestions: [
              'Empezar juego de memoria',
              'Crear tres en raya',
              'Ayuda con Snake Game'
            ]
          }
        ]
      },
      platform: {
        title: 'Ayuda con DevSolve',
        responses: [
          {
            keywords: ['tutorial', 'guía'],
            content: `¡Bienvenido a DevSolve! 🌟

Te ayudo a conocer la plataforma:

1. 📊 Dashboard
   - Progreso personal
   - Estadísticas
   - Logros

2. 📚 Actividades
   - Misiones
   - Ejercicios
   - Proyectos guiados

3. 🏆 Sistema de Logros
   - Insignias
   - Niveles
   - Recompensas

¿Qué área te gustaría explorar primero?`,
            suggestions: [
              'Explícame el dashboard',
              'Cómo funcionan las misiones',
              'Ver mis logros'
            ]
          },
          {
            keywords: ['problema', 'error'],
            content: `¡Estoy aquí para ayudarte! 🛠️

1. 🔍 Diagnóstico
   - Describe el problema
   - Comparte el código
   - Mensajes de error

2. 🎯 Soluciones Comunes
   - Sintaxis
   - Lógica
   - Configuración

3. 📚 Recursos
   - Documentación
   - Ejemplos
   - Tutoriales

¿Cuál es el problema que estás enfrentando?`,
            suggestions: [
              'Tengo un error en mi código',
              'No entiendo la documentación',
              'Necesito ejemplos'
            ]
          }
        ]
      }
    };
  }

  async processMessage(message, userId = 'default') {
    const lowercaseMessage = message.toLowerCase();
    const words = lowercaseMessage.split(/\s+/);

    // Primero verificamos si es una sugerencia exacta
    for (const [contextName, contextData] of Object.entries(this.responses)) {
      for (const response of contextData.responses) {
        if (response.suggestions && response.suggestions.some(suggestion => 
          suggestion.toLowerCase() === lowercaseMessage
        )) {
          const personalizedResponse = await this.contextManager.getPersonalizedResponse(message, userId);
          const finalResponse = {
            content: personalizedResponse.content || response.content,
            suggestions: [...new Set([...response.suggestions, ...personalizedResponse.suggestions])].slice(0, 3)
          };
          await this.contextManager.addToHistory(message, finalResponse.content, userId);
          return finalResponse;
        }
      }
    }

    // Verificamos información del sistema
    for (const word of words) {
      if (this.context.info.has(word)) {
        return this.findResponse('info', lowercaseMessage);
      }
    }

    // Verificamos si es una conversación casual
    for (const word of words) {
      if (this.context.casual.has(word)) {
        return this.findResponse('casual', lowercaseMessage);
      }
    }

    // Buscamos en los otros contextos
    let bestContext = null;
    let maxMatches = 0;

    for (const [contextName, keywords] of Object.entries(this.context)) {
      if (contextName === 'casual' || contextName === 'info') continue;

      let matches = 0;
      for (const word of words) {
        if (keywords.has(word)) matches++;
      }

      if (matches > maxMatches) {
        maxMatches = matches;
        bestContext = contextName;
      }
    }

    if (bestContext) {
      return this.findResponse(bestContext, lowercaseMessage);
    }

    // Respuesta por defecto si no encontramos coincidencias
    return {
      content: `Lo siento, no estoy seguro de cómo ayudarte con eso. 🤔

Puedo asistirte con:

1. 💻 Programación y conceptos
2. 📝 Ejercicios prácticos
3. 🚀 Ideas para proyectos
4. ℹ️ Información sobre DevSolve

¿Qué te gustaría explorar?`,
      suggestions: [
        'Ayuda con programación',
        'Necesito ejercicios',
        'Quiero hacer un proyecto'
      ]
    };
  }

  findResponse(context, message) {
    const contextResponses = this.responses[context].responses;
    for (const response of contextResponses) {
      for (const keyword of response.keywords) {
        if (message.includes(keyword)) {
          return {
            content: response.content,
            suggestions: response.suggestions || []
          };
        }
      }
    }

    // Si no encontramos una respuesta específica, usamos la primera del contexto
    return {
      content: contextResponses[0].content,
      suggestions: contextResponses[0].suggestions || []
    };
  }
}

export default AIProcessor;