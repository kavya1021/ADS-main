import React, { createContext, useContext, useState, useRef } from "react";
import { WEATHER_LIST } from "../utils/constants";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // ── Map State ─────────────────────────────────────────────
  const [flyTarget, setFlyTarget] = useState(null);
  const [flyZoom, setFlyZoom] = useState(13);
  const [liveTraffic, setLiveTraffic] = useState({});
  const [weather, setWeather] = useState(WEATHER_LIST[0]);
  const markerRefs = useRef({});

  // ── Layout & UI Navigation ────────────────────────────────
  const [rightTab, setRightTab] = useState("inventory");
  const [leftTab, setLeftTab] = useState("overview");

  // ── Selection & Campaign Planner ──────────────────────────
  const [selBoards, setSelBoards] = useState([]);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiryBoard, setEnquiryBoard] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [bookSuccess, setBookSuccess] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  // ── Modals & Action States ────────────────────────────────
  const [quotingId, setQuotingId] = useState(null);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const [activePendingBoard, setActivePendingBoard] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // ── Search & Route ────────────────────────────────────────
  const [cityQuery, setCityQuery] = useState("");
  const [cityBoards, setCityBoards] = useState(null);
  const [routeMode, setRouteMode] = useState(false);
  const [fromPt, setFromPt] = useState(null);
  const [toPt, setToPt] = useState(null);
  const [routeBoards, setRouteBoards] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);

  // ── Filters ───────────────────────────────────────────────
  const [filterTypes, setFilterTypes] = useState([]);
  const [filterAvail, setFilterAvail] = useState("all");
  const [filterMinP, setFilterMinP] = useState("");
  const [filterMaxP, setFilterMaxP] = useState("");
  const [filterTraffic, setFilterTraffic] = useState([]);
  const [sortBy, setSortBy] = useState("none");
  const [exType, setExType] = useState(null);

  // ── Global Handlers ───────────────────────────────────────
  const toggleSelect = (board) => {
    setSelBoards((prev) => {
      if (prev.find((b) => b.id === board.id)) return prev.filter((b) => b.id !== board.id);
      return [...prev, board];
    });
  };

  const value = {
    flyTarget, setFlyTarget,
    flyZoom, setFlyZoom,
    markerRefs,
    liveTraffic, setLiveTraffic,
    weather, setWeather,
    rightTab, setRightTab,
    leftTab, setLeftTab,
    selBoards, setSelBoards, toggleSelect,
    showSimulator, setShowSimulator,
    showEnquiry, setShowEnquiry,
    enquiryBoard, setEnquiryBoard,
    lightbox, setLightbox,
    bookSuccess, setBookSuccess,
    showBookModal, setShowBookModal,
    invoiceBooking, setInvoiceBooking,
    quotingId, setQuotingId,
    activeInquiry, setActiveInquiry,
    activePendingBoard, setActivePendingBoard,
    deleteConfirmId, setDeleteConfirmId,
    cityQuery, setCityQuery,
    cityBoards, setCityBoards,
    routeMode, setRouteMode,
    fromPt, setFromPt,
    toPt, setToPt,
    routeBoards, setRouteBoards,
    routeCoords, setRouteCoords,
    filterTypes, setFilterTypes,
    filterAvail, setFilterAvail,
    filterMinP, setFilterMinP,
    filterMaxP, setFilterMaxP,
    filterTraffic, setFilterTraffic,
    sortBy, setSortBy,
    exType, setExType
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  return useContext(AppContext);
};
