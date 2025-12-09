// Servicio para el manejo de archivos adjuntos

export const fileStorageService = {
  // Subir un archivo y obtener su URL
  uploadFile: async (file) => {
    try {
      // Crear un objeto URL temporal para el archivo
      const fileUrl = URL.createObjectURL(file);
      
      // Simular almacenamiento persistente usando IndexedDB
      const fileData = {
        id: Date.now(),
        name: file.name,
        type: file.type,
        size: file.size,
        url: fileUrl,
        uploadDate: new Date().toISOString()
      };

      // Guardar en IndexedDB
      const db = await openDatabase();
      await saveFileData(db, fileData);

      return fileData;
    } catch (error) {
      console.error('Error al subir archivo:', error);
      throw error;
    }
  },

  // Obtener un archivo por su ID
  getFile: async (fileId) => {
    try {
      const db = await openDatabase();
      return await getFileById(db, fileId);
    } catch (error) {
      console.error('Error al obtener archivo:', error);
      throw error;
    }
  },

  // Eliminar un archivo
  deleteFile: async (fileId) => {
    try {
      const db = await openDatabase();
      await deleteFileById(db, fileId);
    } catch (error) {
      console.error('Error al eliminar archivo:', error);
      throw error;
    }
  }
};

// Funciones auxiliares para IndexedDB
const openDatabase = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('FileStorage', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id' });
      }
    };
  });
};

const saveFileData = (db, fileData) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['files'], 'readwrite');
    const store = transaction.objectStore('files');
    const request = store.put(fileData);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

const getFileById = (db, fileId) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['files'], 'readonly');
    const store = transaction.objectStore('files');
    const request = store.get(fileId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

const deleteFileById = (db, fileId) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['files'], 'readwrite');
    const store = transaction.objectStore('files');
    const request = store.delete(fileId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};