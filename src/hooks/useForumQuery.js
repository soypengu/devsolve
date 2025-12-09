import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { forumService } from '../services/forumService';

export const useForumQueries = () => {
  const queryClient = useQueryClient();

  // Consulta para obtener todas las publicaciones
  const { data: publicaciones = [], isLoading, error } = useQuery({
    queryKey: ['publicaciones'],
    queryFn: async () => {
      try {
        const posts = await forumService.getPublicaciones();
        if (!posts) {
          console.warn('No se encontraron publicaciones');
          return [];
        }
        return posts;
      } catch (error) {
        console.error('Error al obtener publicaciones:', error);
        throw new Error('No se pudieron cargar las publicaciones. Por favor, intenta de nuevo más tarde.');
      }
    },
    staleTime: 1000 * 60, // 1 minuto antes de considerar los datos obsoletos
    cacheTime: 1000 * 60 * 5, // Mantener en caché por 5 minutos
    retry: 3, // Aumentar intentos de retry
    retryDelay: attemptIndex => Math.min(1000 * (2 ** attemptIndex), 30000), // Backoff exponencial
    refetchOnWindowFocus: false, // Evitar refetch automático al enfocar la ventana
    initialData: [], // Datos iniciales para evitar undefined
    onError: (error) => {
      console.error('Error en la consulta de publicaciones:', error);
    }
  });

  // Mutación para crear una nueva publicación
  const crearPublicacionMutation = useMutation({
    mutationFn: async (nuevaPublicacion) => {
      try {
        return await forumService.createPost(nuevaPublicacion);
      } catch (error) {
        console.error('Error al crear publicación:', error);
        throw new Error('No se pudo crear la publicación. Por favor, intenta de nuevo.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['publicaciones']);
    },
  });

  // Mutación para actualizar likes
  const actualizarLikesMutation = useMutation({
    mutationFn: async ({ publicacionId, userId }) => {
      try {
        return await forumService.likePost(publicacionId, userId);
      } catch (error) {
        console.error('Error al actualizar likes:', error);
        throw new Error(error.message || 'No se pudo actualizar los likes. Por favor, intenta de nuevo.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['publicaciones']);
    },
  });

  // Mutación para agregar comentarios
  const agregarComentarioMutation = useMutation({
    mutationFn: async ({ publicacionId, comentario }) => {
      try {
        return await forumService.addResponse(publicacionId, comentario);
      } catch (error) {
        console.error('Error al agregar comentario:', error);
        throw new Error('No se pudo agregar el comentario. Por favor, intenta de nuevo.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['publicaciones']);
    },
  });

  // Mutación para eliminar publicaciones (solo admin)
  const eliminarPublicacionMutation = useMutation({
    mutationFn: async ({ publicacionId, userId }) => {
      try {
        return await forumService.deletePost(publicacionId, userId);
      } catch (error) {
        console.error('Error al eliminar publicación:', error);
        throw new Error(error.message || 'No se pudo eliminar la publicación. Por favor, intenta de nuevo.');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['publicaciones']);
    },
  });

  return {
    publicaciones,
    isLoading,
    error,
    crearPublicacion: crearPublicacionMutation.mutate,
    actualizarLikes: actualizarLikesMutation.mutate,
    agregarComentario: agregarComentarioMutation.mutate,
    eliminarPublicacion: eliminarPublicacionMutation.mutate,
    isCreating: crearPublicacionMutation.isLoading,
    isUpdating: actualizarLikesMutation.isLoading || agregarComentarioMutation.isLoading || eliminarPublicacionMutation.isLoading,
  };
};