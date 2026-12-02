import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { CraftProduct } from '../../domain/entities/CraftProduct';
import { User } from '../../domain/entities/User';
import {
  CreateCraftProductUseCase,
  GetOrCreateChatRoomUseCase,
  ListCraftProductsUseCase,
  ListUserChatRoomsUseCase,
} from '../../domain/usecases/chatUseCases';
import { Feedback } from '../components/FeedbackModal';

interface WorkspaceUseCases {
  listProducts: ListCraftProductsUseCase;
  listRooms: ListUserChatRoomsUseCase;
  getOrCreateRoom: GetOrCreateChatRoomUseCase;
  createProduct: CreateCraftProductUseCase;
}

export function useWorkspace(
  useCases: WorkspaceUseCases,
  showError: (message: string) => void,
  showFeedback: (feedback: Feedback) => void
) {
  const [products, setProducts] = useState<CraftProduct[]>([]);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);

  const loadWorkspace = useCallback(
    async (current: User) => {
      setDataLoading(true);
      try {
        const [productList, roomList] = await Promise.all([
          useCases.listProducts.execute(),
          useCases.listRooms.execute(current.id, current.role),
        ]);
        setProducts(productList);
        setRooms(roomList);
        return true;
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Error cargando datos.');
        return false;
      } finally {
        setDataLoading(false);
      }
    },
    [useCases, showError]
  );

  const clearWorkspace = useCallback(() => {
    setActiveRoom(null);
    setProducts([]);
    setRooms([]);
  }, []);

  const openProductChat = async (product: CraftProduct, user: User | null) => {
    if (!user) return;
    try {
      const room = await useCases.getOrCreateRoom.execute({
        productId: product.id,
        clientId: user.id,
        sellerId: product.sellerId,
      });
      setRooms((prev) => (prev.some((r) => r.id === room.id) ? prev : [room, ...prev]));
      setActiveRoom(room);
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'No se pudo abrir la sala de chat.'
      );
    }
  };

  const createProduct = async (
    params: {
      title: string;
      originRegion: string;
      material: string;
      priceUsd: number;
      description: string;
      imageUri?: string | null;
    },
    user: User | null
  ) => {
    if (!user) return;
    try {
      const created = await useCases.createProduct.execute({
        ...params,
        sellerId: user.id,
      });
      setProducts((prev) => [created, ...prev]);
      Keyboard.dismiss();
      showFeedback({ type: 'success', title: '¡Artesanía publicada!', message: 'Tu artesanía ya está disponible en el catálogo.' });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo guardar la artesanía.';
      showError(message);
      throw new Error(message);
    }
  };

  return {
    products,
    rooms,
    dataLoading,
    activeRoom,
    setActiveRoom,
    loadWorkspace,
    clearWorkspace,
    openProductChat,
    createProduct,
  };
}
