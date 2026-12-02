import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Car,
  Compass,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Star,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useParkentFirebase } from '../context/ParkentFirebaseContext';
import { TaxiUnit } from '../data/parkentData';
import { isQuotaError, useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { formatUzs } from './StoreSection';

export type MapModeTab = 'taxis' | 'hotels' | 'shops' | 'explore';

interface ParkentMapSectionProps {
  activeTab: MapModeTab;
  onTabChange: (tab: MapModeTab) => void;
  onOpenAdminTaxis?: () => void;
}

interface PlaceItem {
  id: string;
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  rating?: number;
  userRatingCount?: number;
  phone?: string;
  googleMapsUri?: string;
  primaryType?: string;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  destinationName: string;
}

const PARKENT_CENTER: google.maps.LatLngLiteral = {
  lat: 41.2944,
  lng: 69.6764
};

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const SHOP_SUBFILTERS = [
  { id: 'all', label: 'Barchasi', types: ['supermarket', 'store', 'grocery_store', 'shopping_mall', 'pharmacy'] },
  { id: 'grocery', label: 'Oziq-ovqat', types: ['supermarket', 'grocery_store'] },
  { id: 'pharmacy', label: 'Dorixona', types: ['pharmacy'] },
  { id: 'mall', label: 'Savdo va bozor', types: ['shopping_mall', 'department_store', 'store'] }
] as const;

const EXPLORE_SUBFILTERS = [
  { id: 'all', label: 'Barcha maskanlar', types: ['restaurant', 'cafe', 'park', 'tourist_attraction', 'bank', 'gas_station'] },
  { id: 'food', label: 'Ovqatlanish', types: ['restaurant', 'cafe'] },
  { id: 'tourism', label: 'Turizm va bog\'lar', types: ['tourist_attraction', 'park'] },
  { id: 'services', label: 'Bank va AYoQSh', types: ['bank', 'gas_station'] }
] as const;

export function ParkentMapSection({
  activeTab,
  onTabChange,
  onOpenAdminTaxis
}: ParkentMapSectionProps) {
  if (!API_KEY) {
    return (
      <section id="xarita" className="py-16 lg:py-20 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 bg-slate-50 border border-slate-200 rounded-xl text-center">
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Parkent xaritasi va joylashuv xizmatlari
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Google Maps API kaliti sozlanmagan. Xarita, yaqin taksilar, mehmonxonalar va do'konlarni ko'rish uchun Google Maps Platform sozlamalarini yoqing.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <APIProvider
      apiKey={API_KEY}
      libraries={['places', 'routes', 'marker', 'geometry', 'core']}
      language="uz"
      region="UZ"
    >
      <ParkentMapWorkspace
        activeTab={activeTab}
        onTabChange={onTabChange}
        onOpenAdminTaxis={onOpenAdminTaxis}
      />
    </APIProvider>
  );
}

function PlaceMarkerWithInfo({
  place,
  selected,
  accentColor,
  onSelect,
  onClose,
  onRouteToPlace
}: {
  place: PlaceItem;
  selected: boolean;
  accentColor: string;
  onSelect: () => void;
  onClose: () => void;
  onRouteToPlace: (place: PlaceItem) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.name}
        onClick={onSelect}
      >
        <Pin
          background={selected ? '#0F172A' : accentColor}
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
          scale={selected ? 1.2 : 1.0}
        />
      </AdvancedMarker>
      {selected && marker && (
        <InfoWindow anchor={marker} maxWidth={280} onCloseClick={onClose}>
          <div className="p-1 space-y-2 text-slate-900">
            <h4 className="font-semibold text-sm leading-snug">{place.name}</h4>
            {place.address && (
              <p className="text-xs text-slate-600 leading-relaxed">{place.address}</p>
            )}
            <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
              {place.rating !== undefined && (
                <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {place.rating.toFixed(1)}
                  {place.userRatingCount ? ` (${place.userRatingCount})` : ''}
                </span>
              )}
              {place.phone && (
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="w-3 h-3" />
                  {place.phone}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onRouteToPlace(place)}
                className="px-2.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-md whitespace-nowrap"
              >
                Yo'nalish chizish
              </button>
              {place.googleMapsUri && (
                <a
                  href={place.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-slate-700 hover:text-slate-900 underline whitespace-nowrap"
                >
                  Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function ParkentMapWorkspace({
  activeTab,
  onTabChange,
  onOpenAdminTaxis
}: ParkentMapSectionProps) {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const geometryLib = useMapsLibrary('geometry');
  const {
    taxis: liveTaxis,
    user,
    isAdmin,
    createTaxiBooking,
    updateTaxiBookingStatus
  } = useParkentFirebase();
  const { t } = useLanguage();

  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral>(PARKENT_CENTER);
  const [locationLabel, setLocationLabel] = useState('Parkent markazi');
  const [isLocating, setIsLocating] = useState(false);

  // Places state (Hotels, Shops, Explore)
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [shopFilter, setShopFilter] = useState<string>('all');
  const [exploreFilter, setExploreFilter] = useState<string>('all');
  const [textQuery, setTextQuery] = useState('');

  // Taxi & Route state
  const [animatedPositions, setAnimatedPositions] = useState<
    Record<string, google.maps.LatLngLiteral>
  >({});
  const [selectedTariff, setSelectedTariff] = useState<'Barchasi' | TaxiUnit['tariff']>('Barchasi');
  const [destinationInput, setDestinationInput] = useState('');
  const [destinationPoint, setDestinationPoint] = useState<{
    name: string;
    location: google.maps.LatLngLiteral;
  } | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [bookedTaxi, setBookedTaxi] = useState<{
    taxi: TaxiUnit;
    fare: number;
    etaMins: number;
    bookingId?: string;
  } | null>(null);

  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  const {
    suggestions,
    isLoading: suggestionsLoading,
    resetSession
  } = useAutocompleteSuggestions(destinationInput, userLocation);

  // Trigger quota banner if API fails auth
  useEffect(() => {
    if (loadingStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  // Clear route polylines helper
  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearPolylines();
    };
  }, [clearPolylines]);

  // Compute route via modern Routes API (Route.computeRoutes)
  const computeRouteTo = useCallback(
    async (
      origin: google.maps.LatLngLiteral,
      destination: google.maps.LatLngLiteral,
      destinationName: string
    ) => {
      if (!routesLib || !map) return;

      clearPolylines();
      setRouteLoading(true);
      setRouteError(null);

      try {
        const request = {
          origin,
          destination,
          travelMode: 'DRIVING',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport']
        };

        const response = await (routesLib.Route as unknown as {
          computeRoutes: (req: unknown) => Promise<{
            routes?: Array<{
              distanceMeters?: number;
              durationMillis?: number;
              viewport?: google.maps.LatLngBounds;
              createPolylines: () => google.maps.Polyline[];
            }>;
          }>;
        }).computeRoutes(request);

        const primaryRoute = response?.routes?.[0];
        if (!primaryRoute) {
          setRouteError('Ushbu nuqtalar orasida yo\'nalish topilmadi.');
          setRouteSummary(null);
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#047857',
            strokeWeight: 5,
            strokeOpacity: 0.9
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          destinationName
        });
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setRouteError('Yo\'nalishni hisoblashda xatolik yuz berdi.');
        setRouteSummary(null);
      } finally {
        setRouteLoading(false);
      }
    },
    [routesLib, map, clearPolylines]
  );

  // Locate user via browser Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setPlacesError('Brauzeringizda joylashuvni aniqlash qo\'llab-quvvatlanmaydi.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setUserLocation(coords);
        setLocationLabel('Mening joriy joylashuvim');
        setAnimatedPositions({});
        setBookedTaxi(null);
        map?.panTo(coords);
        map?.setZoom(14);
        setIsLocating(false);
      },
      () => {
        setUserLocation(PARKENT_CENTER);
        setLocationLabel('Parkent markazi');
        setAnimatedPositions({});
        map?.panTo(PARKENT_CENTER);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Map raw Google Places objects into PlaceItem
  const mapPlacesResult = (rawPlaces: google.maps.places.Place[]): PlaceItem[] => {
    return rawPlaces
      .filter((p) => Boolean(p.location))
      .map((p) => {
        const loc = p.location!;
        return {
          id: p.id || `${loc.lat()}-${loc.lng()}`,
          name: p.displayName || 'Nomsiz obyekt',
          address: p.formattedAddress || '',
          location: { lat: loc.lat(), lng: loc.lng() },
          rating: p.rating ?? undefined,
          userRatingCount: p.userRatingCount ?? undefined,
          phone: p.nationalPhoneNumber ?? undefined,
          googleMapsUri: p.googleMapsURI ?? undefined,
          primaryType: p.primaryType ?? undefined
        };
      });
  };

  // Fetch real places in Parkent when switching to Hotels / Shops / Explore
  const fetchNearbyCategoryPlaces = useCallback(async () => {
    if (!placesLib || activeTab === 'taxis') return;

    setPlacesLoading(true);
    setPlacesError(null);
    setSelectedPlaceId(null);

    try {
      const fields = [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'rating',
        'userRatingCount',
        'nationalPhoneNumber',
        'googleMapsURI',
        'primaryType'
      ];

      let types: string[] = [];
      let radius = 10000;
      let fallbackTextQuery = '';

      if (activeTab === 'hotels') {
        types = ['lodging'];
        radius = 18000;
        fallbackTextQuery = 'mehmonxona Parkent';
      } else if (activeTab === 'shops') {
        const found = SHOP_SUBFILTERS.find((f) => f.id === shopFilter) ?? SHOP_SUBFILTERS[0];
        types = [...found.types];
        radius = 10000;
        fallbackTextQuery = 'do\'kon Parkent';
      } else {
        const found = EXPLORE_SUBFILTERS.find((f) => f.id === exploreFilter) ?? EXPLORE_SUBFILTERS[0];
        types = [...found.types];
        radius = 12000;
        fallbackTextQuery = 'Parkent';
      }

      const nearbyRes = await placesLib.Place.searchNearby({
        fields,
        locationRestriction: {
          center: PARKENT_CENTER,
          radius
        },
        includedTypes: types,
        maxResultCount: 15,
        language: 'uz',
        region: 'UZ'
      });

      let mapped = mapPlacesResult(nearbyRes?.places ?? []);

      // If searchNearby has sparse results for lodging in mountain areas, run searchByText
      if (mapped.length === 0 && fallbackTextQuery) {
        const textRes = await placesLib.Place.searchByText({
          fields,
          textQuery: fallbackTextQuery,
          locationBias: {
            center: PARKENT_CENTER,
            radius: 20000
          },
          maxResultCount: 12,
          language: 'uz',
          region: 'UZ'
        });
        mapped = mapPlacesResult(textRes?.places ?? []);
      }

      setPlaces(mapped);
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setPlacesError('Google Places ma\'lumotlarini yuklashda xatolik yuz berdi.');
      setPlaces([]);
    } finally {
      setPlacesLoading(false);
    }
  }, [placesLib, activeTab, shopFilter, exploreFilter]);

  useEffect(() => {
    if (activeTab !== 'taxis') {
      void fetchNearbyCategoryPlaces();
    } else {
      setSelectedPlaceId(null);
    }
  }, [activeTab, fetchNearbyCategoryPlaces]);

  // Text search inside Hotels / Shops / Explore
  const handlePlaceTextSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!placesLib || !textQuery.trim()) return;

    setPlacesLoading(true);
    setPlacesError(null);
    setSelectedPlaceId(null);

    try {
      const res = await placesLib.Place.searchByText({
        fields: [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'rating',
          'userRatingCount',
          'nationalPhoneNumber',
          'googleMapsURI',
          'primaryType'
        ],
        textQuery: `${textQuery.trim()} Parkent`,
        locationBias: {
          center: PARKENT_CENTER,
          radius: 20000
        },
        maxResultCount: 15,
        language: 'uz',
        region: 'UZ'
      });

      const mapped = mapPlacesResult(res?.places ?? []);
      setPlaces(mapped);
      if (mapped[0]?.location) {
        map?.panTo(mapped[0].location);
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setPlacesError('Qidiruv natijalarini yuklab bo\'lmadi.');
    } finally {
      setPlacesLoading(false);
    }
  };

  // Handle autocomplete suggestion selection in Taxi / Map search
  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location', 'viewport']
      });
      resetSession();

      if (!place.location) return;
      const destLoc = {
        lat: place.location.lat(),
        lng: place.location.lng()
      };
      const name =
        place.displayName ||
        place.formattedAddress ||
        suggestion.placePrediction.text.text;

      setDestinationInput(name);
      setDestinationPoint({ name, location: destLoc });
      setBookedTaxi(null);

      await computeRouteTo(userLocation, destLoc, name);
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setRouteError('Tanlangan manzil ma\'lumotlarini olib bo\'lmadi.');
    }
  };

  // Handle clicking on map when in Taxis mode to drop destination pin
  const handleMapClick = useCallback(
    (ev: { detail?: { latLng?: google.maps.LatLngLiteral | null } }) => {
      setSelectedPlaceId(null);
      const latLng = ev?.detail?.latLng;
      if (activeTab === 'taxis' && latLng) {
        const label = `Xaritadagi nuqta (${latLng.lat.toFixed(4)}, ${latLng.lng.toFixed(4)})`;
        setDestinationPoint({ name: label, location: latLng });
        setDestinationInput(label);
        setBookedTaxi(null);
        void computeRouteTo(userLocation, latLng, label);
      }
    },
    [activeTab, userLocation, computeRouteTo]
  );

  // Compute distance from pickup for each nearby taxi
  const taxisWithDistance = useMemo(() => {
    return liveTaxis
      .filter((t) => t.isAvailable !== false)
      .filter((t) => selectedTariff === 'Barchasi' || t.tariff === selectedTariff)
      .map((taxi) => {
        const currentPos = animatedPositions[taxi.id] ?? taxi.position;
        let meters = 850;
        if (geometryLib) {
          meters = geometryLib.spherical.computeDistanceBetween(
            userLocation,
            currentPos
          );
        }
        const etaMins = Math.max(2, Math.round(meters / 350));
        const routeKm = routeSummary ? routeSummary.distanceMeters / 1000 : 3;
        const estimatedFare =
          Math.round((taxi.baseFare + routeKm * taxi.perKmRate) / 500) * 500;
        return {
          ...taxi,
          position: currentPos,
          distanceMeters: Math.round(meters),
          etaMins,
          estimatedFare
        };
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [liveTaxis, animatedPositions, selectedTariff, geometryLib, userLocation, routeSummary]);

  // Animate booked taxi moving smoothly toward pickup locally without spamming Firestore
  useEffect(() => {
    if (!bookedTaxi) return;
    const taxiId = bookedTaxi.taxi.id;
    const basePos = bookedTaxi.taxi.position;
    const interval = setInterval(() => {
      setAnimatedPositions((prev) => {
        const current = prev[taxiId] ?? basePos;
        const dLat = userLocation.lat - current.lat;
        const dLng = userLocation.lng - current.lng;
        if (Math.abs(dLat) < 0.0002 && Math.abs(dLng) < 0.0002) {
          return prev;
        }
        return {
          ...prev,
          [taxiId]: {
            lat: current.lat + dLat * 0.2,
            lng: current.lng + dLng * 0.2
          }
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [bookedTaxi, userLocation]);

  const handleBookTaxi = async (
    taxi: TaxiUnit & { estimatedFare: number; etaMins: number }
  ) => {
    setBookedTaxi({
      taxi,
      fare: taxi.estimatedFare,
      etaMins: taxi.etaMins
    });
    if (user) {
      try {
        const bookingId = await createTaxiBooking({
          passengerName: user.displayName || 'Parkent yo\'lovchisi',
          taxiId: taxi.id,
          carModel: taxi.carModel,
          plateNumber: taxi.plateNumber,
          destinationName: destinationPoint?.name || 'Parkent bo\'ylab safar',
          estimatedFare: taxi.estimatedFare,
          etaMins: taxi.etaMins
        });
        setBookedTaxi((prev) =>
          prev && prev.taxi.id === taxi.id ? { ...prev, bookingId } : prev
        );
      } catch {
        // Keep local dispatch feedback even if booking persistence fails
      }
    }
  };

  const handleCancelBookedTaxi = async () => {
    const currentId = bookedTaxi?.bookingId;
    setBookedTaxi(null);
    if (currentId && user) {
      try {
        await updateTaxiBookingStatus(currentId, 'cancelled');
      } catch {
        // Ignore transient errors on cancel
      }
    }
  };

  const handleRouteToPlace = (place: PlaceItem) => {
    onTabChange('taxis');
    setDestinationPoint({ name: place.name, location: place.location });
    setDestinationInput(place.name);
    setBookedTaxi(null);
    void computeRouteTo(userLocation, place.location, place.name);
  };

  const markerColor =
    activeTab === 'hotels'
      ? '#0369A1'
      : activeTab === 'shops'
      ? '#047857'
      : '#334155';

  return (
    <section id="xarita" className="py-16 lg:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2">
              {t.map.kicker}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              {t.map.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            {isAdmin && onOpenAdminTaxis && (
              <button
                type="button"
                onClick={onOpenAdminTaxis}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                {t.map.addTaxiBtn}
              </button>
            )}
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
              ) : (
                <Crosshair className="w-4 h-4 text-emerald-700" />
              )}
              <span>{locationLabel}</span>
            </button>
          </div>
        </div>

        {/* Unified Workspace Mode Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl mb-6"
          role="tablist"
          aria-label="Xarita bo'limlari"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'taxis'}
            onClick={() => onTabChange('taxis')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'taxis'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Car className="w-4 h-4" />
            {t.map.tabTaxis}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hotels'}
            onClick={() => onTabChange('hotels')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'hotels'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            {t.map.tabHotels}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shops'}
            onClick={() => onTabChange('shops')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'shops'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {t.map.tabShops}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'explore'}
            onClick={() => onTabChange('explore')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'explore'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-4 h-4" />
            {t.map.tabExplore}
          </button>
        </div>

        {/* Split Sidebar + Interactive Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel */}
          <div className="lg:col-span-5 flex flex-col bg-slate-50 border border-slate-200 rounded-xl p-5 max-h-[580px]">
            {activeTab === 'taxis' ? (
              <div className="flex flex-col h-full overflow-hidden">
                <div className="space-y-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Olib ketish nuqtasi</span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                    </span>
                  </div>

                  {/* Destination Autocomplete Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      value={destinationInput}
                      onChange={(e) => setDestinationInput(e.target.value)}
                      placeholder="Qayerga borasiz? (yoki xaritadan tanlang)"
                      aria-label="Boradigan manzil"
                      className="w-full pl-9 pr-8 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                    />
                    {destinationInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setDestinationInput('');
                          setDestinationPoint(null);
                          setRouteSummary(null);
                          clearPolylines();
                          resetSession();
                        }}
                        aria-label="Manzilni tozalash"
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}

                    {(suggestions.length > 0 || suggestionsLoading) && (
                      <ul className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-52 overflow-y-auto divide-y divide-slate-100">
                        {suggestionsLoading && (
                          <li className="px-3 py-2 text-xs text-slate-500">
                            Manzillar qidirilmoqda...
                          </li>
                        )}
                        {suggestions.map((s, idx) => (
                          <li key={idx}>
                            <button
                              type="button"
                              onClick={() => void handleSelectSuggestion(s)}
                              className="w-full text-left px-3 py-2.5 text-xs text-slate-800 hover:bg-slate-50 flex items-start gap-2"
                            >
                              <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <span>{s.placePrediction?.text.text}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Route computation readout */}
                  {routeLoading && (
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
                      <span>Marshrut va masofa hisoblanmoqda...</span>
                    </div>
                  )}
                  {routeError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {routeError}
                    </p>
                  )}
                  {routeSummary && !routeLoading && (
                    <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="text-slate-500 truncate">
                          Manzil: <span className="text-slate-900 font-medium">{routeSummary.destinationName}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums shrink-0 text-slate-900 font-semibold">
                        <span>{(routeSummary.distanceMeters / 1000).toFixed(1)} km</span>
                        <span className="text-slate-300">/</span>
                        <span>{Math.max(1, Math.round(routeSummary.durationMillis / 60000))} daq</span>
                      </div>
                    </div>
                  )}

                  {/* Tariff filter */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                    {(['Barchasi', 'Ekonom', 'Komfort', 'Tog\' yo\'li 4x4'] as const).map((tariff) => (
                      <button
                        key={tariff}
                        type="button"
                        onClick={() => setSelectedTariff(tariff)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                          selectedTariff === tariff
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tariff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Booked Taxi Banner */}
                {bookedTaxi && (
                  <div className="my-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-900">
                        Taksi yo'lga chiqdi · {bookedTaxi.etaMins} daqiqada yetib keladi
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCancelBookedTaxi()}
                        className="text-xs text-emerald-800 underline"
                      >
                        Bekor qilish
                      </button>
                    </div>
                    <p className="text-xs text-emerald-800">
                      {bookedTaxi.taxi.driverName} · {bookedTaxi.taxi.carModel} ({bookedTaxi.taxi.plateNumber})
                    </p>
                  </div>
                )}

                {/* Nearby Taxis List */}
                <div className="flex-1 overflow-y-auto pt-3 space-y-2.5 pr-1">
                  {taxisWithDistance.map((taxi) => (
                    <div
                      key={taxi.id}
                      className="p-3.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5 tabular-nums">
                          <span className="font-medium text-emerald-700">{taxi.tariff}</span>
                          <span aria-hidden="true">·</span>
                          <span>{taxi.distanceMeters} m</span>
                          <span aria-hidden="true">·</span>
                          <span>{taxi.etaMins} daq</span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-900 truncate">
                          {taxi.carModel}
                        </h4>
                        <p className="text-xs text-slate-500 font-mono">
                          {taxi.plateNumber} · {taxi.driverName}
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-1.5">
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatUzs(taxi.estimatedFare)}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleBookTaxi(taxi)}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
                        >
                          Chaqirish
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full overflow-hidden">
                <form onSubmit={handlePlaceTextSearch} className="space-y-3 pb-4 border-b border-slate-200">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={textQuery}
                        onChange={(e) => setTextQuery(e.target.value)}
                        placeholder={
                          activeTab === 'hotels'
                            ? 'Mehmonxona nomini qidiring...'
                            : activeTab === 'shops'
                            ? 'Do\'kon yoki dorixona qidiring...'
                            : 'Parkentda joy qidiring...'
                        }
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg whitespace-nowrap"
                    >
                      Izlash
                    </button>
                  </div>

                  {activeTab === 'shops' && (
                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {SHOP_SUBFILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setShopFilter(f.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                            shopFilter === f.id
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeTab === 'explore' && (
                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {EXPLORE_SUBFILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setExploreFilter(f.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                            exploreFilter === f.id
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}
                </form>

                {/* Results List */}
                <div className="flex-1 overflow-y-auto pt-3 space-y-2.5 pr-1">
                  {placesLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
                      <span className="text-xs">Google Maps joylari yuklanmoqda...</span>
                    </div>
                  ) : placesError ? (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 space-y-2">
                      <p>{placesError}</p>
                      <button
                        type="button"
                        onClick={() => void fetchNearbyCategoryPlaces()}
                        className="font-medium underline"
                      >
                        Qayta urinish
                      </button>
                    </div>
                  ) : places.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                      <p>Ushbu bo'limda joylar topilmadi.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setTextQuery('');
                          void fetchNearbyCategoryPlaces();
                        }}
                        className="text-emerald-700 font-medium underline"
                      >
                        Parkent bo'yicha barcha natijalar
                      </button>
                    </div>
                  ) : (
                    places.map((place) => {
                      const isSelected = place.id === selectedPlaceId;
                      return (
                        <div
                          key={place.id}
                          className={`p-3.5 rounded-lg border transition-colors ${
                            isSelected
                              ? 'bg-emerald-50/70 border-emerald-700'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPlaceId(place.id);
                              map?.panTo(place.location);
                              map?.setZoom(15);
                            }}
                            className="w-full text-left space-y-1"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                                {place.name}
                              </h4>
                              {place.rating !== undefined && (
                                <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-slate-800 shrink-0 tabular-nums">
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  {place.rating.toFixed(1)}
                                </span>
                              )}
                            </div>
                            {place.address && (
                              <p className="text-xs text-slate-500 line-clamp-2">
                                {place.address}
                              </p>
                            )}
                          </button>
                          <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100">
                            {place.phone ? (
                              <span className="text-xs font-mono text-slate-600 tabular-nums">
                                {place.phone}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">Parkent hududi</span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRouteToPlace(place)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              Taksi / Yo'nalish
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Interactive Google Map */}
          <div className="lg:col-span-7 h-[500px] lg:h-[580px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
            <GoogleMap
              defaultCenter={PARKENT_CENTER}
              defaultZoom={13}
              mapId="DEMO_MAP_ID"
              gestureHandling="greedy"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              onClick={handleMapClick}
              style={{ width: '100%', height: '100%' }}
            >
              {/* User / Pickup Location Marker */}
              <AdvancedMarker position={userLocation} title={locationLabel}>
                <div className="w-5 h-5 rounded-full bg-emerald-700 border-2 border-white shadow-md" />
              </AdvancedMarker>

              {/* Destination Marker in Taxi mode */}
              {activeTab === 'taxis' && destinationPoint && (
                <AdvancedMarker
                  position={destinationPoint.location}
                  title={destinationPoint.name}
                >
                  <Pin background="#0F172A" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
                </AdvancedMarker>
              )}

              {/* Taxi Markers */}
              {activeTab === 'taxis' &&
                taxisWithDistance.map((taxi) => (
                  <AdvancedMarker
                    key={taxi.id}
                    position={taxi.position}
                    title={`${taxi.carModel} (${taxi.tariff})`}
                    onClick={() => handleBookTaxi(taxi)}
                  >
                    <div className="px-2 py-1 rounded-md bg-white border border-slate-300 shadow-sm text-[11px] font-semibold text-slate-900 flex items-center gap-1 whitespace-nowrap">
                      <Car className="w-3.5 h-3.5 text-emerald-700" />
                      <span className="tabular-nums">{taxi.etaMins}d</span>
                    </div>
                  </AdvancedMarker>
                ))}

              {/* Place Markers (Hotels / Shops / Explore) */}
              {activeTab !== 'taxis' &&
                places.map((place) => (
                  <PlaceMarkerWithInfo
                    key={place.id}
                    place={place}
                    selected={selectedPlaceId === place.id}
                    accentColor={markerColor}
                    onSelect={() => setSelectedPlaceId(place.id)}
                    onClose={() => setSelectedPlaceId(null)}
                    onRouteToPlace={handleRouteToPlace}
                  />
                ))}
            </GoogleMap>
          </div>
        </div>
      </div>
    </section>
  );
}
