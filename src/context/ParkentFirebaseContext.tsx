import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType
} from '../firebase';
import {
  DEFAULT_TAXIS,
  NEWS_ARTICLES,
  NewsArticle,
  StoreProduct,
  TaxiUnit
} from '../data/parkentData';

export const SUPER_ADMIN_EMAIL = 'siroj201303@gmail.com';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cash' | 'card';
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  deliveryCost: number;
  total: number;
  status: 'new' | 'preparing' | 'delivering' | 'completed' | 'cancelled';
  createdAtMs: number;
}

export interface TaxiBookingRecord {
  id: string;
  userId: string;
  passengerName: string;
  taxiId: string;
  carModel: string;
  plateNumber: string;
  destinationName: string;
  estimatedFare: number;
  etaMins: number;
  status: 'requested' | 'en_route' | 'completed' | 'cancelled';
  createdAtMs: number;
}

interface ParkentFirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  products: StoreProduct[];
  news: NewsArticle[];
  taxis: TaxiUnit[];
  orders: OrderRecord[];
  taxiBookings: TaxiBookingRecord[];
  isSeeding: boolean;
  seedDefaultsNow: () => Promise<void>;
  addProduct: (input: Omit<StoreProduct, 'id'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Omit<StoreProduct, 'id'>>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  clearAllProducts: () => Promise<void>;
  addNews: (input: Omit<NewsArticle, 'id'>) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;
  addTaxi: (input: Omit<TaxiUnit, 'id'>) => Promise<void>;
  updateTaxiAvailability: (id: string, isAvailable: boolean) => Promise<void>;
  deleteTaxi: (id: string) => Promise<void>;
  createOrder: (input: Omit<OrderRecord, 'id' | 'userId' | 'status' | 'createdAtMs'>) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderRecord['status']) => Promise<void>;
  createTaxiBooking: (input: Omit<TaxiBookingRecord, 'id' | 'userId' | 'status' | 'createdAtMs'>) => Promise<string>;
  updateTaxiBookingStatus: (id: string, status: TaxiBookingRecord['status']) => Promise<void>;
}

const LEGACY_SEEDED_PRODUCT_IDS = new Set([
  'prod-togh-asali',
  'prod-sopol-choynak',
  'prod-quruq-meva',
  'prod-rizamat-uzum',
  'prod-kiyikot-choy',
  'prod-yongoq-magzi',
  'prod-tandir-non-patir',
  'prod-qaymoq-sut',
  'prod-uzum-shinni',
  'prod-togh-olmasi',
  'prod-milliy-libos',
  'prod-tezkor-quvvatlagich',
  'prod-oshxona-anjom',
  'prod-moychechak-krem',
  'prod-v2-toy-konstruktor',
  'prod-v2-toy-mashina',
  'prod-v2-toy-ayiqcha',
  'prod-v2-cloth-xudi',
  'prod-v2-cloth-bolalar',
  'prod-v2-food-yog',
  'prod-v2-food-un-guruch',
  'prod-v2-app-kir-yuvish',
  'prod-v2-app-televizor',
  'prod-v2-app-changyutgich',
  'prod-v2-app-choynak-blender'
]);

const ParkentFirebaseContext = createContext<ParkentFirebaseContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function toMillis(val: unknown): number {
  if (val && typeof (val as { toMillis?: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function ParkentFirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDelegatedAdmin, setIsDelegatedAdmin] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<StoreProduct[] | null>(null);
  const [firestoreNews, setFirestoreNews] = useState<NewsArticle[] | null>(null);
  const [firestoreTaxis, setFirestoreTaxis] = useState<TaxiUnit[] | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [taxiBookings, setTaxiBookings] = useState<TaxiBookingRecord[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);

  const seededSessionRef = useRef(false);

  const isSuperAdmin = Boolean(
    user && user.email === SUPER_ADMIN_EMAIL && user.emailVerified
  );
  const isAdmin = isSuperAdmin || isDelegatedAdmin;

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === SUPER_ADMIN_EMAIL) {
          setIsDelegatedAdmin(false);
        } else {
          try {
            const snap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsDelegatedAdmin(snap.exists());
          } catch {
            setIsDelegatedAdmin(false);
          }
        }
      } else {
        setIsDelegatedAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Public catalog listeners: products, news, taxis
  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list: StoreProduct[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            category: String(data.category || ''),
            price: Number(data.price || 0),
            unit: String(data.unit || ''),
            seller: String(data.seller || ''),
            tag: data.tag ? String(data.tag) : undefined,
            description: String(data.description || ''),
            image: data.image ? String(data.image) : undefined,
            imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
            illustrationKey: data.illustrationKey,
            inStock: data.inStock !== false
          };
        });
        setFirestoreProducts(list);
      },
      (error) => {
        console.error('Products listener error:', error);
      }
    );

    const unsubNews = onSnapshot(
      collection(db, 'news'),
      (snap) => {
        const list: NewsArticle[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: data.category || 'Jamiyat',
            date: String(data.date || ''),
            readTime: String(data.readTime || '3 daqiqa'),
            author: String(data.author || ''),
            summary: String(data.summary || ''),
            content: Array.isArray(data.content) ? data.content.map(String) : [],
            image: data.image ? String(data.image) : undefined,
            imageAlt: data.imageAlt ? String(data.imageAlt) : undefined
          };
        });
        setFirestoreNews(list);
      },
      (error) => {
        console.error('News listener error:', error);
      }
    );

    const unsubTaxis = onSnapshot(
      collection(db, 'taxis'),
      (snap) => {
        const list: TaxiUnit[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            driverName: String(data.driverName || ''),
            carModel: String(data.carModel || ''),
            plateNumber: String(data.plateNumber || ''),
            tariff: data.tariff || 'Ekonom',
            baseFare: Number(data.baseFare || 6000),
            perKmRate: Number(data.perKmRate || 2500),
            position: {
              lat: Number(data.lat ?? 41.2944),
              lng: Number(data.lng ?? 69.6764)
            },
            rating: Number(data.rating || 4.9),
            isAvailable: data.isAvailable !== false
          };
        });
        setFirestoreTaxis(list);
      },
      (error) => {
        console.error('Taxis listener error:', error);
      }
    );

    return () => {
      unsubProducts();
      unsubNews();
      unsubTaxis();
    };
  }, []);

  // Orders and TaxiBookings listeners (ONLY when authReady && user)
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      setTaxiBookings([]);
      return;
    }

    const ordersQuery = isSuperAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'orders'), where('userId', '==', user.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list: OrderRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              orderNumber: String(data.orderNumber || ''),
              userId: String(data.userId || ''),
              customerName: String(data.customerName || ''),
              phone: String(data.phone || ''),
              address: String(data.address || ''),
              paymentMethod: data.paymentMethod === 'card' ? 'card' : 'cash',
              items: Array.isArray(data.items) ? data.items : [],
              subtotal: Number(data.subtotal || 0),
              deliveryCost: Number(data.deliveryCost || 0),
              total: Number(data.total || 0),
              status: data.status || 'new',
              createdAtMs: toMillis(data.createdAt)
            } as OrderRecord;
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch {
          // surfaced in logs
        }
      }
    );

    const bookingsQuery = isSuperAdmin
      ? query(collection(db, 'taxiBookings'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'taxiBookings'), where('userId', '==', user.uid));

    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snap) => {
        const list: TaxiBookingRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId || ''),
              passengerName: String(data.passengerName || ''),
              taxiId: String(data.taxiId || ''),
              carModel: String(data.carModel || ''),
              plateNumber: String(data.plateNumber || ''),
              destinationName: String(data.destinationName || ''),
              estimatedFare: Number(data.estimatedFare || 0),
              etaMins: Number(data.etaMins || 3),
              status: data.status || 'requested',
              createdAtMs: toMillis(data.createdAt)
            } as TaxiBookingRecord;
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setTaxiBookings(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'taxiBookings');
        } catch {
          // surfaced in logs
        }
      }
    );

    return () => {
      unsubOrders();
      unsubBookings();
    };
  }, [authReady, user, isSuperAdmin]);

  // Seed default news/taxis when admin logs in, and clear legacy default products once
  const seedDefaultsNow = useCallback(async () => {
    if (!user || !isAdmin || isSeeding) return;
    setIsSeeding(true);
    try {
      const [prodSnap, newsSnap, taxiSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'news')),
        getDocs(collection(db, 'taxis'))
      ]);

      const batch = writeBatch(db);
      let hasWrites = false;

      let clearedLegacy = false;
      try {
        clearedLegacy = localStorage.getItem('parkent_cleared_default_products_v1') === 'true';
      } catch {
        clearedLegacy = false;
      }

      if (!clearedLegacy) {
        prodSnap.docs.forEach((d) => {
          if (LEGACY_SEEDED_PRODUCT_IDS.has(d.id)) {
            batch.delete(d.ref);
            hasWrites = true;
          }
        });
        try {
          localStorage.setItem('parkent_cleared_default_products_v1', 'true');
        } catch {
          // ignore storage failure
        }
      }

      if (newsSnap.empty) {
        NEWS_ARTICLES.forEach((n) => {
          const payload: Record<string, unknown> = {
            title: n.title.slice(0, 200),
            category: n.category,
            date: n.date.slice(0, 40),
            readTime: n.readTime.slice(0, 30),
            author: n.author.slice(0, 80),
            summary: n.summary.slice(0, 500),
            content: n.content.slice(0, 20),
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };
          if (n.image) payload.image = n.image.slice(0, 500);
          if (n.imageAlt) payload.imageAlt = n.imageAlt.slice(0, 160);
          batch.set(doc(db, 'news', n.id), payload);
          hasWrites = true;
        });
      }

      if (taxiSnap.empty) {
        DEFAULT_TAXIS.forEach((t) => {
          batch.set(doc(db, 'taxis', t.id), {
            driverName: t.driverName.slice(0, 80),
            carModel: t.carModel.slice(0, 80),
            plateNumber: t.plateNumber.slice(0, 20),
            tariff: t.tariff,
            baseFare: t.baseFare,
            perKmRate: t.perKmRate,
            lat: t.position.lat,
            lng: t.position.lng,
            rating: t.rating,
            isAvailable: t.isAvailable !== false,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          hasWrites = true;
        });
      }

      if (hasWrites) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed');
    } finally {
      setIsSeeding(false);
    }
  }, [user, isAdmin, isSeeding]);

  useEffect(() => {
    if (authReady && user && isAdmin && !seededSessionRef.current) {
      seededSessionRef.current = true;
      void seedDefaultsNow();
    }
  }, [authReady, user, isAdmin, seedDefaultsNow]);

  const signInWithGoogle = async (): Promise<User | null> => {
    const res = await signInWithPopup(auth, googleProvider);
    return res.user;
  };

  const signOutUser = async (): Promise<void> => {
    seededSessionRef.current = false;
    await signOut(auth);
  };

  // --- CRUD Operations ---
  const addProduct = async (input: Omit<StoreProduct, 'id'>) => {
    if (!user) throw new Error('Tizimga kiring');
    const id = makeId('prod');
    const payload: Record<string, unknown> = {
      name: input.name.trim().slice(0, 120),
      category: input.category.trim().slice(0, 60),
      price: Math.max(0, Number(input.price)),
      unit: input.unit.trim().slice(0, 60),
      seller: input.seller.trim().slice(0, 100),
      description: input.description.trim().slice(0, 1000),
      inStock: input.inStock !== false,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    if (input.tag?.trim()) payload.tag = input.tag.trim().slice(0, 40);
    if (input.image?.trim() && input.image.trim().length <= 350000) {
      payload.image = input.image.trim();
    }
    if (input.imageAlt?.trim()) payload.imageAlt = input.imageAlt.trim().slice(0, 160);
    if (input.illustrationKey) payload.illustrationKey = input.illustrationKey;

    try {
      await setDoc(doc(db, 'products', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${id}`);
    }
  };

  const updateProduct = async (
    id: string,
    updates: Partial<Omit<StoreProduct, 'id'>>
  ) => {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp()
    };
    if (updates.name !== undefined) payload.name = updates.name.trim().slice(0, 120);
    if (updates.category !== undefined) payload.category = updates.category.trim().slice(0, 60);
    if (updates.price !== undefined) payload.price = Math.max(0, Number(updates.price));
    if (updates.unit !== undefined) payload.unit = updates.unit.trim().slice(0, 60);
    if (updates.seller !== undefined) payload.seller = updates.seller.trim().slice(0, 100);
    if (updates.description !== undefined) payload.description = updates.description.trim().slice(0, 1000);
    if (updates.inStock !== undefined) payload.inStock = Boolean(updates.inStock);
    if (updates.tag !== undefined && updates.tag.trim()) payload.tag = updates.tag.trim().slice(0, 40);
    if (updates.image !== undefined && updates.image.trim() && updates.image.trim().length <= 350000) {
      payload.image = updates.image.trim();
    }
    if (updates.illustrationKey !== undefined) payload.illustrationKey = updates.illustrationKey;

    try {
      await updateDoc(doc(db, 'products', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const clearAllProducts = async () => {
    if (!user || !isAdmin) return;
    try {
      const snap = await getDocs(collection(db, 'products'));
      if (snap.empty) return;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products');
    }
  };

  const addNews = async (input: Omit<NewsArticle, 'id'>) => {
    if (!user) throw new Error('Tizimga kiring');
    const id = makeId('news');
    const payload: Record<string, unknown> = {
      title: input.title.trim().slice(0, 200),
      category: input.category,
      date: input.date.trim().slice(0, 40),
      readTime: input.readTime.trim().slice(0, 30),
      author: input.author.trim().slice(0, 80),
      summary: input.summary.trim().slice(0, 500),
      content: input.content.slice(0, 20).map((c) => c.trim().slice(0, 2000)),
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    if (input.image?.trim() && input.image.trim().length <= 350000) {
      payload.image = input.image.trim();
    }
    if (input.imageAlt?.trim()) payload.imageAlt = input.imageAlt.trim().slice(0, 160);

    try {
      await setDoc(doc(db, 'news', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `news/${id}`);
    }
  };

  const deleteNews = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'news', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `news/${id}`);
    }
  };

  const addTaxi = async (input: Omit<TaxiUnit, 'id'>) => {
    if (!user) throw new Error('Tizimga kiring');
    const id = makeId('taxi');
    try {
      await setDoc(doc(db, 'taxis', id), {
        driverName: input.driverName.trim().slice(0, 80),
        carModel: input.carModel.trim().slice(0, 80),
        plateNumber: input.plateNumber.trim().slice(0, 20),
        tariff: input.tariff,
        baseFare: Math.max(0, Number(input.baseFare)),
        perKmRate: Math.max(0, Number(input.perKmRate)),
        lat: Number(input.position.lat),
        lng: Number(input.position.lng),
        rating: Math.min(5, Math.max(1, Number(input.rating))),
        isAvailable: input.isAvailable !== false,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `taxis/${id}`);
    }
  };

  const updateTaxiAvailability = async (id: string, isAvailable: boolean) => {
    try {
      await updateDoc(doc(db, 'taxis', id), {
        isAvailable,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `taxis/${id}`);
    }
  };

  const deleteTaxi = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'taxis', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `taxis/${id}`);
    }
  };

  const createOrder = async (
    input: Omit<OrderRecord, 'id' | 'userId' | 'status' | 'createdAtMs'>
  ) => {
    if (!user) throw new Error('Buyurtma berish uchun Google orqali kiring');
    const id = makeId('ord');
    try {
      await setDoc(doc(db, 'orders', id), {
        orderNumber: input.orderNumber,
        userId: user.uid,
        customerName: input.customerName.trim().slice(0, 100),
        phone: input.phone.trim().slice(0, 25),
        address: input.address.trim().slice(0, 240),
        paymentMethod: input.paymentMethod,
        items: input.items.slice(0, 50),
        subtotal: Number(input.subtotal),
        deliveryCost: Number(input.deliveryCost),
        total: Number(input.total),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
    }
  };

  const updateOrderStatus = async (id: string, status: OrderRecord['status']) => {
    try {
      await updateDoc(doc(db, 'orders', id), {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
    }
  };

  const createTaxiBooking = async (
    input: Omit<TaxiBookingRecord, 'id' | 'userId' | 'status' | 'createdAtMs'>
  ): Promise<string> => {
    if (!user) throw new Error('Taksi chaqirish uchun Google orqali kiring');
    const id = makeId('ride');
    try {
      await setDoc(doc(db, 'taxiBookings', id), {
        userId: user.uid,
        passengerName: input.passengerName.trim().slice(0, 100),
        taxiId: input.taxiId,
        carModel: input.carModel.trim().slice(0, 80),
        plateNumber: input.plateNumber.trim().slice(0, 20),
        destinationName: input.destinationName.trim().slice(0, 200),
        estimatedFare: Number(input.estimatedFare),
        etaMins: Number(input.etaMins),
        status: 'requested',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `taxiBookings/${id}`);
    }
  };

  const updateTaxiBookingStatus = async (
    id: string,
    status: TaxiBookingRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'taxiBookings', id), {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `taxiBookings/${id}`);
    }
  };

  const products = useMemo(() => {
    if (!firestoreProducts) return [];
    let clearedLegacy = false;
    try {
      clearedLegacy = localStorage.getItem('parkent_cleared_default_products_v1') === 'true';
    } catch {
      clearedLegacy = false;
    }
    if (!clearedLegacy) {
      return firestoreProducts.filter((p) => !LEGACY_SEEDED_PRODUCT_IDS.has(p.id));
    }
    return firestoreProducts;
  }, [firestoreProducts]);

  const news = useMemo(() => {
    if (firestoreNews && firestoreNews.length > 0) {
      return firestoreNews;
    }
    return NEWS_ARTICLES;
  }, [firestoreNews]);

  const taxis = useMemo(() => {
    if (firestoreTaxis && firestoreTaxis.length > 0) {
      return firestoreTaxis;
    }
    return DEFAULT_TAXIS;
  }, [firestoreTaxis]);

  return (
    <ParkentFirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isSuperAdmin,
        signInWithGoogle,
        signOutUser,
        products,
        news,
        taxis,
        orders,
        taxiBookings,
        isSeeding,
        seedDefaultsNow,
        addProduct,
        updateProduct,
        deleteProduct,
        clearAllProducts,
        addNews,
        deleteNews,
        addTaxi,
        updateTaxiAvailability,
        deleteTaxi,
        createOrder,
        updateOrderStatus,
        createTaxiBooking,
        updateTaxiBookingStatus
      }}
    >
      {children}
    </ParkentFirebaseContext.Provider>
  );
}

export function useParkentFirebase() {
  const ctx = useContext(ParkentFirebaseContext);
  if (!ctx) {
    throw new Error('useParkentFirebase must be used inside ParkentFirebaseProvider');
  }
  return ctx;
}
