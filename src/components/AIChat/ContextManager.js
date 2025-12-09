// Gestor de Contexto y Aprendizaje para el chatbot

class ContextManager {
  constructor() {
    this.conversationHistory = [];
    this.userPreferences = new Map();
    this.learningPatterns = new Map();
    this.frequentQuestions = new Map();
    this.contextualMemory = new Map();
    this.conversationState = new Map(); // Estado actual de cada conversación
    this.emotionalContext = new Map(); // Contexto emocional del usuario
    this.topicChains = new Map(); // Cadenas de temas relacionados
  }

  // Agregar una nueva interacción a la historia
  addToHistory(message, response, userId) {
    const currentContext = this.getCurrentContext();
    const interaction = {
      timestamp: new Date().toISOString(),
      userId,
      message,
      response,
      context: currentContext,
      emotion: this.detectEmotion(message),
      intent: this.detectIntent(message),
      topicFlow: this.updateTopicFlow(message, currentContext.topics)
    };
    this.conversationHistory.push(interaction);
    this.updateLearningPatterns(message, response);
    this.updateFrequentQuestions(message);
    this.updateConversationState(userId, interaction);
    this.updateEmotionalContext(userId, interaction);
  }

  // Obtener el contexto actual basado en la conversación reciente
  getCurrentContext() {
    const recentHistory = this.conversationHistory.slice(-5);
    return {
      topics: this.extractTopics(recentHistory),
      sentiment: this.analyzeSentiment(recentHistory),
      complexity: this.determineComplexity(recentHistory)
    };
  }

  // Extraer temas principales de la conversación
  extractTopics(history) {
    const topics = new Set();
    history.forEach(interaction => {
      // Análisis simple de palabras clave
      const keywords = interaction.message.toLowerCase().split(' ');
      keywords.forEach(word => {
        if (this.isRelevantKeyword(word)) {
          topics.add(word);
        }
      });
    });
    return Array.from(topics);
  }

  // Determinar si una palabra es una palabra clave relevante
  isRelevantKeyword(word) {
    const relevantTerms = new Set([
      'java', 'javascript', 'python', 'programación',
      'ejercicio', 'proyecto', 'error', 'problema',
      'aprender', 'ayuda', 'explicar', 'cómo'
    ]);
    return relevantTerms.has(word);
  }

  // Analizar el sentimiento general de la conversación
  analyzeSentiment(history) {
    const positiveWords = new Set(['gracias', 'excelente', 'genial', 'bueno', 'ayuda']);
    const negativeWords = new Set(['error', 'problema', 'difícil', 'confuso', 'mal']);
    
    let sentiment = 0;
    history.forEach(interaction => {
      const words = interaction.message.toLowerCase().split(' ');
      words.forEach(word => {
        if (positiveWords.has(word)) sentiment++;
        if (negativeWords.has(word)) sentiment--;
      });
    });
    return sentiment > 0 ? 'positive' : sentiment < 0 ? 'negative' : 'neutral';
  }

  // Determinar la complejidad de las preguntas del usuario
  determineComplexity(history) {
    const complexityIndicators = {
      basic: new Set(['qué', 'cómo', 'cuál', 'dónde']),
      intermediate: new Set(['por qué', 'explica', 'diferencia', 'comparar']),
      advanced: new Set(['implementar', 'optimizar', 'arquitectura', 'diseñar'])
    };

    let complexityScore = 0;
    history.forEach(interaction => {
      const message = interaction.message.toLowerCase();
      Object.entries(complexityIndicators).forEach(([level, indicators]) => {
        indicators.forEach(indicator => {
          if (message.includes(indicator)) {
            complexityScore += level === 'basic' ? 1 : level === 'intermediate' ? 2 : 3;
          }
        });
      });
    });

    return complexityScore <= 5 ? 'basic' : complexityScore <= 10 ? 'intermediate' : 'advanced';
  }

  // Actualizar patrones de aprendizaje
  updateLearningPatterns(message, response) {
    const pattern = this.extractPattern(message);
    if (!this.learningPatterns.has(pattern)) {
      this.learningPatterns.set(pattern, { count: 0, responses: new Set() });
    }
    const patternData = this.learningPatterns.get(pattern);
    patternData.count++;
    patternData.responses.add(response);
  }

  // Extraer patrón de pregunta
  extractPattern(message) {
    return message.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(' ')
      .filter(word => !this.isStopWord(word))
      .join(' ');
  }

  // Identificar palabras vacías
  isStopWord(word) {
    const stopWords = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'pero', 'si', 'no']);
    return stopWords.has(word);
  }

  // Actualizar preguntas frecuentes
  updateFrequentQuestions(message) {
    const pattern = this.extractPattern(message);
    const count = this.frequentQuestions.get(pattern) || 0;
    this.frequentQuestions.set(pattern, count + 1);
  }

  // Obtener sugerencias basadas en el contexto actual
  getSuggestions(currentMessage) {
    const context = this.getCurrentContext();
    const suggestions = [];

    // Sugerencias basadas en temas relacionados
    context.topics.forEach(topic => {
      const relatedQuestions = this.findRelatedQuestions(topic);
      suggestions.push(...relatedQuestions);
    });

    // Sugerencias basadas en complejidad
    if (context.complexity === 'basic') {
      suggestions.push('¿Podrías explicarme más sobre este tema?');
      suggestions.push('¿Tienes algún ejemplo práctico?');
    } else if (context.complexity === 'intermediate') {
      suggestions.push('¿Cómo se implementa esto en un proyecto real?');
      suggestions.push('¿Cuáles son las mejores prácticas?');
    } else {
      suggestions.push('¿Qué patrones de diseño se recomiendan?');
      suggestions.push('¿Cómo se puede optimizar?');
    }

    return suggestions.slice(0, 3); // Limitar a 3 sugerencias
  }

  // Encontrar preguntas relacionadas con un tema
  findRelatedQuestions(topic) {
    const related = [];
    this.frequentQuestions.forEach((count, question) => {
      if (question.includes(topic) && count > 1) {
        related.push(question);
      }
    });
    return related.sort((a, b) => 
      this.frequentQuestions.get(b) - this.frequentQuestions.get(a)
    ).slice(0, 2);
  }

  // Obtener respuesta personalizada basada en el contexto
  getPersonalizedResponse(message, userId) {
    const context = this.getCurrentContext();
    const userPrefs = this.userPreferences.get(userId) || {};
    
    // Adaptar la respuesta según el nivel y preferencias
    return {
      content: this.adaptResponseContent(message, context, userPrefs),
      suggestions: this.getSuggestions(message)
    };
  }

  // Adaptar el contenido de la respuesta según el contexto
  adaptResponseContent(message, context, userPrefs) {
    let baseResponse = this.findBestMatchingResponse(message);
    
    // Ajustar según el nivel de complejidad
    if (context.complexity === 'basic') {
      baseResponse = this.simplifyResponse(baseResponse);
    } else if (context.complexity === 'advanced') {
      baseResponse = this.enhanceResponse(baseResponse);
    }

    // Personalizar según preferencias del usuario
    if (userPrefs.preferredLanguage) {
      baseResponse = this.translateResponse(baseResponse, userPrefs.preferredLanguage);
    }

    return baseResponse;
  }

  // Encontrar la mejor respuesta coincidente con contexto conversacional
  findBestMatchingResponse(message) {
    const pattern = this.extractPattern(message);
    const intent = this.detectIntent(message);
    const emotion = this.detectEmotion(message);
    let bestMatch = null;
    let highestScore = 0;

    this.learningPatterns.forEach((data, savedPattern) => {
      const contextScore = this.calculateContextScore(pattern, savedPattern, intent, emotion);
      if (contextScore > highestScore) {
        bestMatch = this.selectContextualResponse(Array.from(data.responses), intent, emotion);
        highestScore = contextScore;
      }
    });

    if (!bestMatch) {
      bestMatch = this.generateDynamicResponse(message, intent, emotion);
    }

    return bestMatch;
  }

  // Simplificar una respuesta para nivel básico
  simplifyResponse(response) {
    // Agregar más explicaciones y ejemplos básicos
    return response + "\n\n¿Te gustaría que te explique algo más en detalle?";
  }

  // Mejorar una respuesta para nivel avanzado
  enhanceResponse(response) {
    // Agregar información técnica y referencias avanzadas
    return response + "\n\n¿Te interesaría profundizar en algún aspecto específico?";
  }

  // Traducir respuesta (simulado)
  translateResponse(response, language) {
    // Aquí se implementaría la traducción real
    return response;
  }

  // Detectar la emoción en el mensaje del usuario
  detectEmotion(message) {
    const emotionPatterns = {
      feliz: ['feliz', 'contento', 'alegre', 'encantado', 'genial', ':)', '😊'],
      frustrado: ['frustrado', 'molesto', 'difícil', 'no funciona', 'error', ':('],
      curioso: ['interesante', 'curiosidad', 'cómo', 'por qué', 'explica'],
      confundido: ['confundido', 'no entiendo', 'complejo', 'difícil', '🤔'],
      agradecido: ['gracias', 'agradezco', 'excelente', 'útil', '🙏']
    };

    const messageLower = message.toLowerCase();
    let dominantEmotion = 'neutral';
    let maxCount = 0;

    Object.entries(emotionPatterns).forEach(([emotion, patterns]) => {
      const count = patterns.reduce((acc, pattern) => 
        acc + (messageLower.includes(pattern.toLowerCase()) ? 1 : 0), 0);
      if (count > maxCount) {
        maxCount = count;
        dominantEmotion = emotion;
      }
    });

    return dominantEmotion;
  }

  // Detectar la intención del usuario
  detectIntent(message) {
    const intentPatterns = {
      pregunta: ['qué', 'cómo', 'cuál', 'dónde', 'por qué', '?'],
      solicitudAyuda: ['ayuda', 'necesito', 'puedes', 'podrías'],
      compartirInfo: ['te cuento', 'mira', 'sabes', 'he encontrado'],
      feedback: ['me parece', 'creo que', 'pienso', 'considero'],
      continuarTema: ['y entonces', 'además', 'también', 'por otro lado']
    };

    const messageLower = message.toLowerCase();
    let dominantIntent = 'general';
    let maxCount = 0;

    Object.entries(intentPatterns).forEach(([intent, patterns]) => {
      const count = patterns.reduce((acc, pattern) => 
        acc + (messageLower.includes(pattern.toLowerCase()) ? 1 : 0), 0);
      if (count > maxCount) {
        maxCount = count;
        dominantIntent = intent;
      }
    });

    return dominantIntent;
  }

  // Actualizar el flujo de temas en la conversación
  updateTopicFlow(message, currentTopics) {
    const userId = message.userId;
    if (!this.topicChains.has(userId)) {
      this.topicChains.set(userId, []);
    }

    const topicChain = this.topicChains.get(userId);
    const newTopics = new Set(currentTopics);
    
    if (topicChain.length > 0) {
      const lastTopics = new Set(topicChain[topicChain.length - 1]);
      const continuedTopics = Array.from(newTopics).filter(topic => lastTopics.has(topic));
      if (continuedTopics.length > 0) {
        return {
          continued: continuedTopics,
          new: Array.from(newTopics).filter(topic => !lastTopics.has(topic))
        };
      }
    }

    topicChain.push(Array.from(newTopics));
    if (topicChain.length > 5) topicChain.shift();
    
    return {
      continued: [],
      new: Array.from(newTopics)
    };
  }

  // Actualizar el estado de la conversación
  updateConversationState(userId, interaction) {
    if (!this.conversationState.has(userId)) {
      this.conversationState.set(userId, {
        currentTopic: null,
        questionChain: [],
        lastInteraction: null,
        engagementLevel: 0
      });
    }

    const state = this.conversationState.get(userId);
    state.currentTopic = interaction.context.topics[0] || state.currentTopic;
    state.questionChain.push(interaction.intent === 'pregunta');
    state.lastInteraction = interaction;
    state.engagementLevel = this.calculateEngagementLevel(state);

    if (state.questionChain.length > 5) state.questionChain.shift();
  }

  // Actualizar el contexto emocional
  updateEmotionalContext(userId, interaction) {
    if (!this.emotionalContext.has(userId)) {
      this.emotionalContext.set(userId, {
        emotionHistory: [],
        dominantEmotion: 'neutral',
        emotionalTrend: 'stable'
      });
    }

    const context = this.emotionalContext.get(userId);
    context.emotionHistory.push(interaction.emotion);
    if (context.emotionHistory.length > 5) context.emotionHistory.shift();

    context.dominantEmotion = this.calculateDominantEmotion(context.emotionHistory);
    context.emotionalTrend = this.calculateEmotionalTrend(context.emotionHistory);
  }

  // Calcular el nivel de engagement
  calculateEngagementLevel(state) {
    const questionFrequency = state.questionChain.filter(isQuestion => isQuestion).length / state.questionChain.length;
    const topicConsistency = state.currentTopic ? 1 : 0;
    const interactionRecency = (new Date() - new Date(state.lastInteraction.timestamp)) / 1000 / 60; // en minutos

    return (questionFrequency * 0.4 + topicConsistency * 0.3 + (interactionRecency < 5 ? 0.3 : 0));
  }

  // Calcular la emoción dominante
  calculateDominantEmotion(emotionHistory) {
    const emotionCounts = emotionHistory.reduce((counts, emotion) => {
      counts[emotion] = (counts[emotion] || 0) + 1;
      return counts;
    }, {});

    return Object.entries(emotionCounts)
      .sort(([,a], [,b]) => b - a)[0][0];
  }

  // Calcular la tendencia emocional
  calculateEmotionalTrend(emotionHistory) {
    const emotionalValues = {
      feliz: 2,
      agradecido: 1,
      neutral: 0,
      confundido: -1,
      frustrado: -2
    };

    const trend = emotionHistory
      .map(emotion => emotionalValues[emotion] || 0)
      .reduce((acc, val, i, arr) => i > 0 ? acc + (val - arr[i-1]) : 0, 0);

    return trend > 0 ? 'improving' : trend < 0 ? 'declining' : 'stable';
  }

  // Calcular puntuación de contexto para encontrar la mejor respuesta
  calculateContextScore(pattern, savedPattern, intent, emotion) {
    const patternMatch = savedPattern.includes(pattern) ? 1 : 0;
    const intentMatch = this.learningPatterns.get(savedPattern)?.intent === intent ? 0.3 : 0;
    const emotionMatch = this.learningPatterns.get(savedPattern)?.emotion === emotion ? 0.2 : 0;
    return patternMatch + intentMatch + emotionMatch;
  }

  // Seleccionar respuesta contextual
  selectContextualResponse(responses, intent, emotion) {
    const contextualResponses = responses.filter(response => {
      const responseContext = this.learningPatterns.get(this.extractPattern(response));
      return responseContext?.intent === intent || responseContext?.emotion === emotion;
    });

    return contextualResponses.length > 0 ? 
      contextualResponses[Math.floor(Math.random() * contextualResponses.length)] :
      responses[0];
  }

  // Generar respuesta dinámica cuando no hay coincidencias
  generateDynamicResponse(message, intent, emotion) {
    const context = this.getCurrentContext();
    const topics = context.topics;
    const complexity = context.complexity;
    
    // Analizar el mensaje para extraer información clave
    const keywords = message.toLowerCase().split(' ');
    const questionWords = keywords.filter(word => ['qué', 'cómo', 'por qué', 'cuándo', 'dónde'].includes(word));
    const topicWords = keywords.filter(word => this.isRelevantKeyword(word));
    
    // Construir una respuesta basada en el análisis
    let response = '';
    
    // Añadir reconocimiento emocional y respuesta base
    const emotionalResponses = {
      feliz: 'Me alegra ver tu entusiasmo. ',
      frustrado: 'Entiendo tu frustración. Trabajemos juntos para encontrar una solución. ',
      confundido: 'No te preocupes si algo no está claro. Estoy aquí para ayudarte a entenderlo mejor. ',
      curioso: 'Me encanta tu curiosidad. Exploremos este tema juntos. ',
      agradecido: 'Gracias por compartir tu perspectiva. Tu feedback es muy valioso. ',
      neutral: 'Entiendo tu mensaje. '
    };
    response += emotionalResponses[emotion] || emotionalResponses.neutral;
    
    // Añadir contexto basado en la intención
    const intentResponses = {
      pregunta: (hasTopics) => hasTopics ? 
        `Sobre ${topicWords.join(' y ')}, permíteme compartir mi conocimiento. ` :
        'Tu pregunta es interesante. Déjame ayudarte a encontrar la información que buscas. ',
      solicitudAyuda: (hasTopics) => hasTopics ?
        `Respecto a ${topicWords.join(' y ')}, estoy aquí para ayudarte. ` :
        'Estoy aquí para ayudarte. Trabajemos juntos en encontrar la mejor solución. ',
      compartirInfo: () => 'Gracias por compartir esa información. Me ayuda a entender mejor el contexto y a proporcionarte una mejor asistencia. ',
      feedback: () => 'Aprecio tu retroalimentación. Esto me ayuda a mejorar y a ofrecerte un mejor servicio. ',
      continuarTema: () => 'Continuemos explorando este tema. ',
      general: () => 'Estoy aquí para ayudarte. '
    };
    
    response += (intentResponses[intent] || intentResponses.general)(topicWords.length > 0);
    
    // Añadir contenido específico basado en la complejidad y el contexto
    const complexityResponses = {
      basic: 'Intentaré explicarlo de manera sencilla y clara. ',
      intermediate: 'Proporcionaré una explicación balanceada entre conceptos básicos y detalles técnicos. ',
      advanced: 'Profundizaremos en los detalles técnicos y conceptos avanzados. '
    };
    response += complexityResponses[complexity] || complexityResponses.intermediate;
    
    // Añadir sugerencias relevantes basadas en el contexto
    if (topics.length > 0) {
      response += `Podemos explorar más sobre ${topics.join(', ')}. `;
    }
    
    // Añadir una pregunta de seguimiento contextual
    const followUpQuestions = {
      pregunta: '¿Hay algún aspecto específico que te gustaría explorar con más detalle?',
      solicitudAyuda: '¿Podrías darme más detalles sobre lo que necesitas para poder ayudarte mejor?',
      compartirInfo: '¿Qué otros aspectos te gustaría compartir para entender mejor tu situación?',
      feedback: '¿Hay algo más que consideres importante mencionar para mejorar mi asistencia?',
      continuarTema: '¿Qué aspecto de este tema te gustaría explorar a continuación?',
      general: '¿Cómo puedo ayudarte a alcanzar tu objetivo?'
    };
    
    response += followUpQuestions[intent] || followUpQuestions.general;
    
    return response;
  }
}

export default ContextManager;