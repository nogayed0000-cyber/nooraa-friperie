import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Category,
  OrderRecord,
  Product,
  ProductCondition,
} from '../data/catalog';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';

export type OrderStatus =
  | 'En attente'
  | 'Payée'
  | 'En préparation'
  | 'En livraison'
  | 'Livrée'
  | 'Annulée';

export type MessageStatus = 'Nouveau' | 'Lu' | 'Traité';

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  zone: 'Dakar' | 'Hors Dakar';
  paymentMethod: 'Paiement à la livraison' | 'Wave' | 'Orange Money';
  status: OrderStatus;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAtMs: number;
  createdAtShortDate: string;
  createdAtLabel: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: MessageStatus;
  createdAtLabel: string;
}

export const ORDER_STATUSES: OrderStatus[] = [
  'En attente',
  'Payée',
  'En préparation',
  'En livraison',
  'Livrée',
  'Annulée',
];

export const MESSAGE_STATUSES: MessageStatus[] = ['Nouveau', 'Lu', 'Traité'];

function sanitizeId(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

function formatDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'À l’instant';
}

function formatShortDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  return 'Aujourd’hui';
}

function toTimestampMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return 0;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchFirestoreProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        name: String(data.name ?? ''),
        price: Number(data.price ?? 0),
        category: (data.category as Category) || 'Femmes',
        subCategory: String(data.subCategory ?? ''),
        image: String(data.image ?? ''),
        size: String(data.size ?? 'M'),
        condition: (data.condition as ProductCondition) || 'Très bon état',
        fabric: String(data.fabric ?? ''),
        color: String(data.color ?? ''),
        description: String(data.description ?? ''),
        stock: Number(data.stock ?? 1),
        featured: Boolean(data.featured),
      };
    });
  } catch (error) {
    console.warn('Could not load Firestore products, using bundled catalog:', error);
    return [];
  }
}

export async function saveProductToFirestore(
  product: Omit<Product, 'id'> & { id?: string },
  isNew: boolean
): Promise<Product> {
  const id = isNew
    ? `${sanitizeId(product.name)}-${Math.random().toString(36).slice(2, 6)}`
    : sanitizeId(product.id ?? product.name);
  const path = `products/${id}`;

  const cleanPayload = {
    id: id.slice(0, 80),
    name: product.name.trim().slice(0, 120),
    price: Math.max(0, Math.min(10000000, Math.round(Number(product.price) || 0))),
    category: product.category,
    subCategory: product.subCategory.trim().slice(0, 60) || 'Autres',
    image: product.image.trim().slice(0, 1000),
    size: product.size.trim().slice(0, 30) || 'M',
    condition: product.condition,
    fabric: product.fabric.trim().slice(0, 80) || 'coton',
    color: product.color.trim().slice(0, 80) || 'naturel',
    description: product.description.trim().slice(0, 1200) || 'Pièce unique vérifiée.',
    stock: Math.max(0, Math.min(1000, Math.round(Number(product.stock) || 0))),
    featured: Boolean(product.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', id), {
        name: cleanPayload.name,
        price: cleanPayload.price,
        category: cleanPayload.category,
        subCategory: cleanPayload.subCategory,
        image: cleanPayload.image,
        size: cleanPayload.size,
        condition: cleanPayload.condition,
        fabric: cleanPayload.fabric,
        color: cleanPayload.color,
        description: cleanPayload.description,
        stock: cleanPayload.stock,
        featured: cleanPayload.featured,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      id: cleanPayload.id,
      name: cleanPayload.name,
      price: cleanPayload.price,
      category: cleanPayload.category,
      subCategory: cleanPayload.subCategory,
      image: cleanPayload.image,
      size: cleanPayload.size,
      condition: cleanPayload.condition,
      fabric: cleanPayload.fabric,
      color: cleanPayload.color,
      description: cleanPayload.description,
      stock: cleanPayload.stock,
      featured: cleanPayload.featured,
    };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCatalogToFirestore(products: Product[]): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;
  for (const p of products) {
    const id = sanitizeId(p.id);
    batch.set(doc(db, 'products', id), {
      id,
      name: p.name.slice(0, 120),
      price: Math.max(0, Math.round(p.price)),
      category: p.category,
      subCategory: p.subCategory.slice(0, 60),
      image: p.image.slice(0, 1000),
      size: p.size.slice(0, 30),
      condition: p.condition,
      fabric: p.fabric.slice(0, 80),
      color: p.color.slice(0, 80),
      description: p.description.slice(0, 1200),
      stock: Math.max(0, Math.round(p.stock)),
      featured: Boolean(p.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count += 1;
  }
  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function createOrderInFirestore(order: OrderRecord): Promise<void> {
  const docId = `${sanitizeId(order.id)}-${Date.now().toString(36)}`;
  const path = `orders/${docId}`;
  const cleanItems = order.items.slice(0, 25).map((item) => ({
    name: String(item.name).slice(0, 120),
    quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
    price: Math.max(0, Math.round(Number(item.price) || 0)),
  }));

  if (cleanItems.length === 0) return;

  try {
    await setDoc(doc(db, 'orders', docId), {
      orderNumber: sanitizeId(order.id).toUpperCase().slice(0, 32),
      customerName: order.customerName.trim().slice(0, 120) || 'Client',
      phone: order.phone.trim().slice(0, 32) || '+221',
      address: order.address.trim().slice(0, 300) || 'Dakar',
      zone: order.deliveryFee >= 3000 ? 'Hors Dakar' : 'Dakar',
      paymentMethod: order.paymentMethod,
      status: 'En attente',
      items: cleanItems,
      subtotal: Math.max(0, Math.round(order.subtotal)),
      deliveryFee: Math.max(0, Math.round(order.deliveryFee)),
      total: Math.max(0, Math.round(order.total)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrdersForAdmin(): Promise<AdminOrder[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderNumber: String(data.orderNumber ?? d.id),
        customerName: String(data.customerName ?? ''),
        phone: String(data.phone ?? ''),
        address: String(data.address ?? ''),
        zone: data.zone === 'Hors Dakar' ? 'Hors Dakar' : 'Dakar',
        paymentMethod:
          data.paymentMethod === 'Wave' || data.paymentMethod === 'Orange Money'
            ? data.paymentMethod
            : 'Paiement à la livraison',
        status: ORDER_STATUSES.includes(data.status as OrderStatus)
          ? (data.status as OrderStatus)
          : 'En attente',
        items: Array.isArray(data.items)
          ? data.items.map((item: { name?: unknown; quantity?: unknown; price?: unknown }) => ({
              name: String(item?.name ?? ''),
              quantity: Number(item?.quantity ?? 1),
              price: Number(item?.price ?? 0),
            }))
          : [],
        subtotal: Number(data.subtotal ?? 0),
        deliveryFee: Number(data.deliveryFee ?? 0),
        total: Number(data.total ?? 0),
        createdAtMs: toTimestampMs(data.createdAt),
        createdAtShortDate: formatShortDate(data.createdAt),
        createdAtLabel: formatDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderFromFirestore(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createMessageInFirestore(msg: {
  name: string;
  phone: string;
  message: string;
}): Promise<void> {
  const docId = `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `messages/${docId}`;
  try {
    await setDoc(doc(db, 'messages', docId), {
      name: msg.name.trim().slice(0, 120),
      phone: msg.phone.trim().slice(0, 32),
      message: msg.message.trim().slice(0, 1500),
      status: 'Nouveau',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMessagesForAdmin(): Promise<ContactMessageRecord[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        phone: String(data.phone ?? ''),
        message: String(data.message ?? ''),
        status: MESSAGE_STATUSES.includes(data.status as MessageStatus)
          ? (data.status as MessageStatus)
          : 'Nouveau',
        createdAtLabel: formatDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageStatusInFirestore(
  messageId: string,
  status: MessageStatus
): Promise<void> {
  const path = `messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'messages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessageFromFirestore(messageId: string): Promise<void> {
  const path = `messages/${messageId}`;
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
