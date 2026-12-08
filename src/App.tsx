import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect, createContext } from "react";
import Homepage from "./Homepage";
import Events from "./pages/Events";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AntaraPage from "./pages/antaraPage/AntaraPage";
import DoorTransition from "./pages/components/page-transition/DoorTransition";
import { useMainHamStore } from "./utils/store";

export const navContext = createContext<{ goToPage?: (page: string) => void }>(
  {}
);

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const setMainHamOpen = useMainHamStore((state) => state.setMainHamOpen);

  const pageList = ["home", "events", "login", "register"];

  const [currentPage, setCurrentPage] = useState<string>(
    location.pathname === "/"
      ? "home"
      : location.pathname.replace("/", "")
  );

  const [doorPhase, setDoorPhase] = useState<
    "idle" | "closing" | "waiting" | "opening"
  >("idle");

  const nextRoute = useRef<string | null>(null);

  useEffect(() => {
    const path = location.pathname.replace("/", "");

    setCurrentPage(
      pageList.includes(path)
        ? path
        : path === ""
        ? "home"
        : path
    );
    document.body.classList.remove("scroll-locked");
  }, [location.pathname]);

  const handleDoorsClosed = () => {
    setDoorPhase("waiting");
    setMainHamOpen(false);

    if (nextRoute.current) {
      navigate(nextRoute.current, { state: { startAnimation: true } });
    }

    setTimeout(() => {
      setDoorPhase("opening");
    }, 500);
  };

  const handleDoorsOpened = () => {
    setDoorPhase("idle");
    nextRoute.current = null;
  };

  const goToPage = (path: string) => {
    if (location.pathname !== path) {
      nextRoute.current = path;
      setDoorPhase("closing");
    } else {
      setMainHamOpen(false);
    }
  };

  return (
    <navContext.Provider value={{ goToPage }}>
      <DoorTransition
        phase={doorPhase}
        onClosed={handleDoorsClosed}
        onOpened={handleDoorsOpened}
      />
      <h1 style={{ display: "none" }}>IGNITIA | ANTARA</h1>

      {currentPage === "home" ? (
        <Homepage goToPage={goToPage} />
      ) : currentPage === "events" ? (
        <Events goToPage={goToPage} />
      ) : currentPage === "login" ? (
        <Login goToPage={goToPage} />
      ) : currentPage === "register" ? (
        <Register goToPage={goToPage} />
      ) : (
        <AntaraPage routeKey={currentPage} goToPage={goToPage} />
      )}
    </navContext.Provider>
  );
}
