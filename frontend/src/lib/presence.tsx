import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { apiErrorMessage, apiRequest } from "./api";
import { useAuth } from "./auth";
import { toCoordinate, type Coordinates } from "./care";

const ONLINE_KEY = "nanny-go-online";
// The server drops a position after five minutes, so this also keeps a stationary nanny visible.
const SEND_EVERY_MS = 20_000;

interface PresenceValue {
  online: boolean;
  position: Coordinates | null;
  problem: string;
  goOnline: () => void;
  goOffline: () => Promise<void>;
}

const PresenceContext = createContext<PresenceValue | null>(null);

function send(online: boolean, position: Coordinates | null) {
  return apiRequest("/api/care/presence/", {
    method: "PUT",
    body: JSON.stringify({
      is_online: online,
      latitude: position ? toCoordinate(position.latitude) : null,
      longitude: position ? toCoordinate(position.longitude) : null,
    }),
  });
}

/** Shares a nanny's location while they are online, on whichever page of the app they are. */
export function PresenceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const isNanny = user?.role === "nanny";
  const [wanted, setWanted] = useState(false);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [problem, setProblem] = useState("");
  const latest = useRef<Coordinates | null>(null);
  // Requests run one after another, so a late position update cannot undo "go offline".
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const wantedRef = useRef(false);
  const online = isNanny && wanted;

  useEffect(() => {
    if (isNanny && window.sessionStorage.getItem(ONLINE_KEY)) {
      wantedRef.current = true;
      setWanted(true);
    }
  }, [isNanny]);

  const publish = useCallback(() => {
    queue.current = queue.current.then(async () => {
      if (!wantedRef.current || !latest.current) return;
      try {
        await send(true, latest.current);
        setProblem("");
      } catch (error) {
        setProblem(apiErrorMessage(error, "Your location could not be sent. Retrying."));
      }
    });
  }, []);

  const stop = useCallback((message = "") => {
    wantedRef.current = false;
    window.sessionStorage.removeItem(ONLINE_KEY);
    latest.current = null;
    setWanted(false);
    setPosition(null);
    setProblem(message);
  }, []);

  const goOffline = useCallback(async () => {
    if (!wantedRef.current) return;
    stop();
    queue.current = queue.current.then(() =>
      send(false, null).catch(() =>
        setProblem("Could not reach the server. Your position expires within five minutes."),
      ),
    );
    await queue.current;
  }, [stop]);

  const goOnline = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setProblem("This browser cannot share a location.");
      return;
    }
    wantedRef.current = true;
    window.sessionStorage.setItem(ONLINE_KEY, "1");
    setProblem("");
    setWanted(true);
  }, []);

  useEffect(() => {
    if (!online) return;
    let first = true;
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        latest.current = { latitude: coords.latitude, longitude: coords.longitude };
        setPosition(latest.current);
        if (first) {
          first = false;
          publish();
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          stop("Location permission was refused. Allow it in your browser to go online.");
        } else {
          setProblem("Waiting for a location signal...");
        }
      },
      { enableHighAccuracy: true, maximumAge: 10_000 },
    );
    const timer = window.setInterval(publish, SEND_EVERY_MS);
    return () => {
      navigator.geolocation.clearWatch(watch);
      window.clearInterval(timer);
    };
  }, [online, publish, stop]);

  // Signing out stops sharing.
  useEffect(() => {
    if (!user && wantedRef.current) stop();
  }, [user, stop]);

  const value = useMemo(
    () => ({ online, position, problem, goOnline, goOffline }),
    [online, position, problem, goOnline, goOffline],
  );

  return <PresenceContext.Provider value={value}>{children}</PresenceContext.Provider>;
}

export function usePresence() {
  const value = useContext(PresenceContext);
  if (!value) throw new Error("usePresence must be used within PresenceProvider.");
  return value;
}
