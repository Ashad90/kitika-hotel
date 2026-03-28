"use client";

import { useState, useMemo, useCallback } from "react";
import countryList from "react-select-country-list";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Locale } from "@/contexts/LanguageContext";

const inputShell =
  "kitika-field w-full px-4 py-3 border font-(--font-body) focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none bg-gray-50/90 border-gray-200";
const inputError = "!border-red-500";
const inputOk = "!border-gray-200";
const btnPrimary =
  "kitika-field w-full px-6 py-3.5 text-white font-semibold transition-all bg-gradient-to-r from-[#c9944a] to-[#dba765] hover:from-[#b8863f] hover:to-[#c9944a] shadow-sm";
const btnSecondary =
  "kitika-field w-full px-6 py-3.5 border border-gray-300 text-gray-800 font-medium hover:bg-gray-50 transition-colors bg-white";

const MAX_ID_DOC_BYTES = 5 * 1024 * 1024;
const ID_DOC_ACCEPT_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
  "image/pjpeg",
]);

type ReservationType = "chambre" | "salle" | "table";
type RoomType = "standard" | "executive" | "suite";

function InputIcon({
  icon,
  position = "left",
}: {
  icon: "user" | "mail" | "phone" | "globe" | "calendar" | "document";
  position?: "left" | "right";
}) {
  const size = 18;
  const icons = {
    user: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx={12} cy={7} r={4} />
      </svg>
    ),
    mail: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
    phone: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
    globe: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <circle cx={12} cy={12} r={10} />
        <line x1={2} y1={12} x2={22} y2={12} />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    calendar: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x={3} y={4} width={18} height={18} rx={2} ry={2} />
        <line x1={16} y1={2} x2={16} y2={6} />
        <line x1={8} y1={2} x2={8} y2={6} />
        <line x1={3} y1={10} x2={21} y2={10} />
      </svg>
    ),
    document: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1={16} y1={13} x2={8} y2={13} />
        <line x1={16} y1={17} x2={8} y2={17} />
      </svg>
    ),
  };
  const posClass = position === "left" ? "left-3" : "right-3";
  return (
    <span className={`absolute ${posClass} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}>
      {icons[icon]}
    </span>
  );
}

function StackField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-2">
        {label}
      </label>
      <div className="relative w-full">
        {children}
        {error ? <p className="text-red-500 text-xs mt-1.5">{error}</p> : null}
      </div>
    </div>
  );
}

function SectionRule({ title }: { title: string }) {
  return (
    <div className="pt-2">
      <div className="border-t border-gray-200 pt-6 mt-2" role="separator" />
      <p className="text-sm font-semibold text-gray-800 mb-4">{title}</p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:items-baseline py-3 border-b border-gray-100 last:border-b-0">
      <span className="text-sm text-gray-500 shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-900 sm:text-end break-words">{value}</span>
    </div>
  );
}

const reservationTypes: { value: ReservationType; labelKey: string }[] = [
  { value: "chambre", labelKey: "booking.typeRoom" },
  { value: "salle", labelKey: "booking.typeHall" },
  { value: "table", labelKey: "booking.typeTable" },
];

const roomTypes: { value: RoomType; labelKey: string }[] = [
  { value: "standard", labelKey: "booking.roomStandard" },
  { value: "executive", labelKey: "booking.roomExecutive" },
  { value: "suite", labelKey: "booking.roomSuite" },
];

function dateLocale(loc: Locale): string {
  if (loc === "ar") return "ar";
  if (loc === "ru") return "ru";
  if (loc === "es") return "es";
  if (loc === "en") return "en";
  return "fr";
}

function formatDateDisplay(iso: string, locale: Locale): string {
  if (!iso) return "—";
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(dateLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function BookingWidget({
  initialType,
  initialRoomType,
}: { initialType?: ReservationType; initialRoomType?: RoomType } = {}) {
  const { t, locale } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<ReservationType>(initialType ?? "chambre");
  const [roomType, setRoomType] = useState<RoomType>(initialRoomType ?? "standard");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState<"conference" | "soiree" | "">("");
  const [tables, setTables] = useState(1);
  const [guests, setGuests] = useState(1);
  const [fullName, setFullName] = useState("");
  const [nationality, setNationality] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [idDocType, setIdDocType] = useState("");
  const [idDocNumber, setIdDocNumber] = useState("");
  const [idDocFile, setIdDocFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const countryOptions = useMemo(() => countryList().getData(), []);

  const idDocTypeLabel = useCallback(() => {
    const map: Record<string, string> = {
      passport: t("booking.idDocPassport"),
      national_id: t("booking.idDocNationalId"),
      driver_license: t("booking.idDocDriver"),
      professional_card: t("booking.idDocProfessional"),
    };
    return idDocType ? map[idDocType] ?? idDocType : "—";
  }, [idDocType, t]);

  const reservationTypeSummary = t(reservationTypes.find((x) => x.value === type)!.labelKey);
  const roomTypeSummary =
    type === "chambre" ? t(roomTypes.find((x) => x.value === roomType)!.labelKey) : null;

  const validatePersonalAndId = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) newErrors.fullName = t("booking.errorFullNameRequired");
    if (!nationality.trim()) newErrors.nationality = t("booking.errorNationalityRequired");
    if (!email.trim()) newErrors.email = t("booking.errorEmailRequired");
    if (!phone.trim()) newErrors.phone = t("booking.errorPhoneRequired");
    if (!idDocType) newErrors.idDocType = t("booking.errorIdDocTypeRequired");
    else {
      if (!idDocNumber.trim()) newErrors.idDocNumber = t("booking.errorIdDocNumberRequired");
      if (!idDocFile) newErrors.idDocFile = t("booking.errorIdDocFileRequired");
    }
    if (Object.keys(newErrors).length === 0) setErrors({});
    else setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateReservationOnly = () => {
    const newErrors: Record<string, string> = {};
    if (type === "chambre") {
      if (!arrival) newErrors.arrival = t("booking.errorArrivalRequired");
      if (!departure) newErrors.departure = t("booking.errorDepartureRequired");
      if (arrival && departure && new Date(departure) <= new Date(arrival)) {
        newErrors.departure = t("booking.errorDepartureAfterArrival");
      }
    } else if (type === "salle") {
      if (!eventType) newErrors.hallType = t("booking.errorHallTypeRequired");
      if (!eventDate) newErrors.eventDate = t("booking.errorEventDateRequired");
    } else if (type === "table") {
      if (!eventDate) newErrors.eventDate = t("booking.errorDateRequired");
      if (tables < 1) newErrors.tables = t("booking.errorMinTables");
      if (guests < 1) newErrors.guests = t("booking.errorMinGuests");
    }
    if (Object.keys(newErrors).length === 0) setErrors({});
    else setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    if (type === "chambre") {
      if (!arrival) newErrors.arrival = t("booking.errorArrivalRequired");
      if (!departure) newErrors.departure = t("booking.errorDepartureRequired");
      if (arrival && departure && new Date(departure) <= new Date(arrival)) {
        newErrors.departure = t("booking.errorDepartureAfterArrival");
      }
    } else if (type === "salle") {
      if (!eventType) newErrors.hallType = t("booking.errorHallTypeRequired");
      if (!eventDate) newErrors.eventDate = t("booking.errorEventDateRequired");
    } else if (type === "table") {
      if (!eventDate) newErrors.eventDate = t("booking.errorDateRequired");
      if (tables < 1) newErrors.tables = t("booking.errorMinTables");
      if (guests < 1) newErrors.guests = t("booking.errorMinGuests");
    }
    if (!fullName.trim()) newErrors.fullName = t("booking.errorFullNameRequired");
    if (!nationality.trim()) newErrors.nationality = t("booking.errorNationalityRequired");
    if (!email.trim()) newErrors.email = t("booking.errorEmailRequired");
    if (!phone.trim()) newErrors.phone = t("booking.errorPhoneRequired");
    if (!idDocType) newErrors.idDocType = t("booking.errorIdDocTypeRequired");
    else {
      if (!idDocNumber.trim()) newErrors.idDocNumber = t("booking.errorIdDocNumberRequired");
      if (!idDocFile) newErrors.idDocFile = t("booking.errorIdDocFileRequired");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleIdDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) {
      setIdDocFile(null);
      return;
    }
    if (f.size > MAX_ID_DOC_BYTES) {
      setErrors((prev) => ({ ...prev, idDocFile: t("booking.errorIdDocFileSize") }));
      e.target.value = "";
      return;
    }
    const mime = (f.type || "").toLowerCase();
    const extOk = /\.(pdf|png|jpe?g|svg)$/i.test(f.name);
    const mimeOk =
      ID_DOC_ACCEPT_MIME.has(mime) || ((!mime || mime === "application/octet-stream") && extOk);
    if (!mimeOk) {
      setErrors((prev) => ({ ...prev, idDocFile: t("booking.errorIdDocFileType") }));
      e.target.value = "";
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.idDocFile;
      return next;
    });
    setIdDocFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 3) return;
    if (!validateAll()) return;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
    const fd = new FormData();
    fd.append("type", type);
    fd.append("name", fullName.trim());
    fd.append("nationality", nationality.trim());
    fd.append("email", email.trim());
    fd.append("phone", phone.trim());
    fd.append("idDocumentType", idDocType);
    fd.append("idDocumentNumber", idDocNumber.trim());
    if (idDocFile) fd.append("document", idDocFile);

    if (type === "chambre") {
      fd.append("roomType", roomType);
      fd.append("arrivalDate", arrival);
      fd.append("departureDate", departure);
      fd.append("adults", String(adults));
      fd.append("children", String(children));
    } else if (type === "salle") {
      fd.append("eventDate", eventDate);
      fd.append("eventType", eventType || "");
      fd.append("guests", String(guests));
    } else if (type === "table") {
      fd.append("eventDate", eventDate);
      fd.append("tables", String(tables));
      fd.append("guests", String(guests));
    }

    try {
      const res = await fetch(`${backendUrl}/api/reservations`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrors({ submit: (err as { error?: string }).error || t("booking.errorSubmit") });
        return;
      }
    } catch {
      setErrors({ submit: t("booking.errorNetwork") });
      return;
    }
    const params = new URLSearchParams({ success: "1", type });
    if (type === "chambre") {
      params.set("roomType", roomType);
      params.set("arrival", arrival);
      params.set("departure", departure);
      params.set("adults", String(adults));
      params.set("children", String(children));
    } else {
      params.set("date", eventDate);
      if (type === "table") params.set("tables", String(tables));
      params.set("guests", String(guests));
    }
    window.location.href = `/reservation?${params.toString()}`;
  };

  const goNext = () => {
    if (step === 1 && validatePersonalAndId()) setStep(2);
    else if (step === 2 && validateReservationOnly()) setStep(3);
  };

  const goBack = () => {
    setErrors((prev) => {
      const n = { ...prev };
      delete n.submit;
      return n;
    });
    setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s));
  };

  const inputWithIcon = (position: "left" | "right") =>
    position === "left" ? "pl-10 pr-4" : "pr-10 pl-4";

  const minDate = new Date().toISOString().split("T")[0];

  return (
    <form
      className="kitika-form-card p-8 lg:p-10 xl:p-12"
      onSubmit={handleSubmit}
      noValidate
    >
      <h3 className="font-(--font-title) text-2xl text-gray-900 mb-2 text-center sm:text-start">
        {t("booking.title")}
      </h3>
      <p className="text-sm text-gray-500 mb-6 text-center sm:text-start">
        {t("booking.stepProgress", { current: step, total: 3 })}
      </p>
      <div className="flex justify-center gap-1.5 mb-8" aria-hidden>
        {([1, 2, 3] as const).map((s) => (
          <div
            key={s}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step >= s ? "w-8 bg-kitika-gold" : "w-2 bg-gray-200"
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-5 animate-fadeIn">
          <p className="text-sm font-semibold text-gray-800 mb-1">{t("booking.personalInfo")}</p>
          <div className="space-y-4">
            <StackField id="fullName" label={t("booking.fullName")} error={errors.fullName}>
              <div className="relative">
                <InputIcon icon="user" position="left" />
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder={t("booking.fullNamePlaceholder")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`${inputShell} ${inputWithIcon("left")} ${errors.fullName ? inputError : inputOk}`}
                />
              </div>
            </StackField>
            <StackField id="nationality" label={t("booking.nationality")} error={errors.nationality}>
              <div className="relative">
                <InputIcon icon="globe" position="left" />
                <select
                  id="nationality"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className={`${inputShell} pl-10 pr-4 cursor-pointer appearance-none ${errors.nationality ? inputError : inputOk}`}
                  aria-label={t("booking.nationality")}
                >
                  <option value="">{t("booking.nationalityPlaceholder")}</option>
                  {countryOptions.map((opt: { value: string; label: string }) => (
                    <option key={opt.value} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </StackField>
            <StackField id="email" label={t("booking.email")} error={errors.email}>
              <div className="relative">
                <InputIcon icon="mail" position="left" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t("booking.emailPlaceholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputShell} ${inputWithIcon("left")} ${errors.email ? inputError : inputOk}`}
                />
              </div>
            </StackField>
            <StackField id="phone" label={t("booking.phone")} error={errors.phone}>
              <div className="relative">
                <InputIcon icon="phone" position="left" />
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t("booking.phonePlaceholder")}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputShell} ${inputWithIcon("left")} ${errors.phone ? inputError : inputOk}`}
                />
              </div>
            </StackField>
          </div>

          <SectionRule title={t("booking.idDocumentSectionTitle")} />
          <div className="space-y-4">
            <StackField id="idDocType" label={t("booking.idDocumentLabel")} error={errors.idDocType}>
              <div className="relative">
                <InputIcon icon="document" position="left" />
                <select
                  id="idDocType"
                  value={idDocType}
                  onChange={(e) => {
                    setIdDocType(e.target.value);
                    setErrors((prev) => {
                      const n = { ...prev };
                      delete n.idDocType;
                      return n;
                    });
                  }}
                  className={`${inputShell} pl-10 pr-4 cursor-pointer appearance-none ${errors.idDocType ? inputError : inputOk}`}
                  aria-label={t("booking.idDocumentLabel")}
                >
                  <option value="">{t("booking.idDocumentPlaceholder")}</option>
                  <option value="passport">{t("booking.idDocPassport")}</option>
                  <option value="national_id">{t("booking.idDocNationalId")}</option>
                  <option value="driver_license">{t("booking.idDocDriver")}</option>
                  <option value="professional_card">{t("booking.idDocProfessional")}</option>
                </select>
              </div>
            </StackField>
            {idDocType ? (
              <>
                <StackField id="idDocNumber" label={t("booking.idDocumentNumberLabel")} error={errors.idDocNumber}>
                  <input
                    id="idDocNumber"
                    type="text"
                    autoComplete="off"
                    placeholder={t("booking.idDocumentNumberPlaceholder")}
                    value={idDocNumber}
                    onChange={(e) => setIdDocNumber(e.target.value)}
                    className={`${inputShell} ${errors.idDocNumber ? inputError : inputOk}`}
                  />
                </StackField>
                <StackField id="idDocFile" label={t("booking.idDocumentFileLabel")} error={errors.idDocFile}>
                  <input
                    id="idDocFile"
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.svg,application/pdf,image/png,image/jpeg,image/svg+xml"
                    onChange={handleIdDocFileChange}
                    className={`block w-full text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-kitika-gold/15 file:text-gray-800 ${errors.idDocFile ? "text-red-600" : ""}`}
                    aria-label={t("booking.idDocumentFileLabel")}
                  />
                  <p className="text-xs text-gray-500 mt-1.5">{t("booking.idDocumentFileHint")}</p>
                </StackField>
              </>
            ) : null}
          </div>

          <div className="pt-4">
            <button type="button" onClick={goNext} className={btnPrimary}>
              {t("booking.next")}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 animate-fadeIn">
          <SectionRule title={t("booking.stepChoiceTitle")} />
          <StackField id="reservation-type" label={t("booking.typeLabel")}>
            <select
              id="reservation-type"
              value={type}
              onChange={(e) => {
                const next = e.target.value as ReservationType;
                setType(next);
                if (next !== "salle") setEventType("");
                setErrors((prev) => {
                  const n = { ...prev };
                  delete n.submit;
                  return n;
                });
              }}
              className={`${inputShell} pr-4 cursor-pointer appearance-none border-gray-200`}
              aria-label={t("booking.typeAria")}
            >
              {reservationTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(opt.labelKey)}
                </option>
              ))}
            </select>
          </StackField>

          {type === "chambre" && (
            <div className="space-y-4">
              <StackField id="roomType" label={t("booking.roomTypeLabel")} error={errors.roomType}>
                <select
                  id="roomType"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as RoomType)}
                  className={`${inputShell} pr-4 cursor-pointer appearance-none ${errors.roomType ? inputError : inputOk}`}
                  aria-label={t("booking.roomTypeAria")}
                >
                  {roomTypes.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.labelKey)}
                    </option>
                  ))}
                </select>
              </StackField>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <StackField id="arrival" label={t("booking.arrivalDate")} error={errors.arrival}>
                  <div className="relative">
                    <InputIcon icon="calendar" position="right" />
                    <input
                      id="arrival"
                      type="date"
                      value={arrival}
                      onChange={(e) => setArrival(e.target.value)}
                      className={`${inputShell} ${inputWithIcon("right")} ${errors.arrival ? inputError : inputOk}`}
                      min={minDate}
                    />
                  </div>
                </StackField>
                <StackField id="departure" label={t("booking.departureDate")} error={errors.departure}>
                  <div className="relative">
                    <InputIcon icon="calendar" position="right" />
                    <input
                      id="departure"
                      type="date"
                      value={departure}
                      onChange={(e) => setDeparture(e.target.value)}
                      className={`${inputShell} ${inputWithIcon("right")} ${errors.departure ? inputError : inputOk}`}
                      min={arrival || minDate}
                    />
                  </div>
                </StackField>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-3">{t("booking.guests")}</p>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                  <div className="flex items-center gap-3">
                    <label htmlFor="adults" className="text-sm text-gray-600 whitespace-nowrap">
                      {t("booking.adults")}
                    </label>
                    <input
                      id="adults"
                      type="number"
                      min={1}
                      max={10}
                      value={adults}
                      onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className={`${inputShell} w-16 text-center px-2 ${inputOk}`}
                      aria-label={t("booking.adultsAria")}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <label htmlFor="children" className="text-sm text-gray-600 whitespace-nowrap">
                      {t("booking.children")}
                    </label>
                    <input
                      id="children"
                      type="number"
                      min={0}
                      max={10}
                      value={children}
                      onChange={(e) => setChildren(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      className={`${inputShell} w-16 text-center px-2 ${inputOk}`}
                      aria-label={t("booking.childrenAria")}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === "salle" && (
            <div className="space-y-4">
              <StackField id="hall-type" label={t("booking.hallTypeLabel")} error={errors.hallType}>
                <select
                  id="hall-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as "conference" | "soiree" | "")}
                  className={`${inputShell} pr-4 cursor-pointer appearance-none ${errors.hallType ? inputError : inputOk}`}
                  aria-label={t("booking.hallTypeAria")}
                >
                  <option value="">{t("booking.select")}</option>
                  <option value="conference">{t("booking.conference")}</option>
                  <option value="soiree">{t("booking.soiree")}</option>
                </select>
              </StackField>
              <StackField id="eventDate-salle" label={t("booking.date")} error={errors.eventDate}>
                <div className="relative">
                  <InputIcon icon="calendar" position="right" />
                  <input
                    id="eventDate-salle"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={`${inputShell} ${inputWithIcon("right")} ${errors.eventDate ? inputError : inputOk}`}
                    min={minDate}
                    aria-label={t("booking.eventDateAria")}
                  />
                </div>
              </StackField>
              <StackField id="guests-salle" label={t("booking.guestsCount")}>
                <input
                  id="guests-salle"
                  type="number"
                  min={1}
                  max={500}
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className={`${inputShell} max-w-[10rem] ${inputOk}`}
                  aria-label={t("booking.guestsCountAria")}
                />
              </StackField>
            </div>
          )}

          {type === "table" && (
            <div className="space-y-4">
              <StackField id="eventDate-table" label={t("booking.date")} error={errors.eventDate}>
                <div className="relative">
                  <InputIcon icon="calendar" position="right" />
                  <input
                    id="eventDate-table"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className={`${inputShell} ${inputWithIcon("right")} ${errors.eventDate ? inputError : inputOk}`}
                    min={minDate}
                    aria-label={t("booking.bookingDateAria")}
                  />
                </div>
              </StackField>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StackField id="tables" label={t("booking.tablesCount")} error={errors.tables}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTables(Math.max(1, tables - 1))}
                      className="kitika-field w-10 h-11 border border-gray-200 flex items-center justify-center font-medium hover:bg-gray-100 bg-gray-50"
                      aria-label={t("booking.decreaseTablesAria")}
                    >
                      −
                    </button>
                    <input
                      id="tables"
                      type="number"
                      min={1}
                      max={20}
                      value={tables}
                      onChange={(e) => setTables(Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)))}
                      className={`${inputShell} flex-1 text-center ${errors.tables ? inputError : inputOk}`}
                      aria-label={t("booking.tablesCountAria")}
                    />
                    <button
                      type="button"
                      onClick={() => setTables(Math.min(20, tables + 1))}
                      className="kitika-field w-10 h-11 border border-gray-200 flex items-center justify-center font-medium hover:bg-gray-100 bg-gray-50"
                      aria-label={t("booking.increaseTablesAria")}
                    >
                      +
                    </button>
                  </div>
                </StackField>
                <StackField id="guests-table" label={t("booking.guestsCount")} error={errors.guests}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                      className="kitika-field w-10 h-11 border border-gray-200 flex items-center justify-center font-medium hover:bg-gray-100 bg-gray-50"
                      aria-label={t("booking.decreaseGuestsAria")}
                    >
                      −
                    </button>
                    <input
                      id="guests-table"
                      type="number"
                      min={1}
                      max={50}
                      value={guests}
                      onChange={(e) => setGuests(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
                      className={`${inputShell} flex-1 text-center ${errors.guests ? inputError : inputOk}`}
                      aria-label={t("booking.guestsCountAria")}
                    />
                    <button
                      type="button"
                      onClick={() => setGuests(Math.min(50, guests + 1))}
                      className="kitika-field w-10 h-11 border border-gray-200 flex items-center justify-center font-medium hover:bg-gray-100 bg-gray-50"
                      aria-label={t("booking.increaseGuestsAria")}
                    >
                      +
                    </button>
                  </div>
                </StackField>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
            <button type="button" onClick={goBack} className={btnSecondary}>
              {t("booking.back")}
            </button>
            <button type="button" onClick={goNext} className={btnPrimary}>
              {t("booking.next")}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5 animate-fadeIn">
          <SectionRule title={t("booking.stepConfirmTitle")} />
          <p className="text-sm text-gray-600 -mt-2 mb-2">{t("booking.stepConfirmSubtitle")}</p>

          <div className="border border-gray-100 bg-gray-50/50 p-4 sm:p-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-kitika-gold mb-2">
              {t("booking.personalInfo")}
            </p>
            <SummaryRow label={t("booking.fullName")} value={fullName.trim() || "—"} />
            <SummaryRow label={t("booking.nationality")} value={nationality.trim() || "—"} />
            <SummaryRow label={t("booking.email")} value={email.trim() || "—"} />
            <SummaryRow label={t("booking.phone")} value={phone.trim() || "—"} />
            <SummaryRow label={t("booking.idDocumentLabel")} value={idDocTypeLabel()} />
            <SummaryRow label={t("booking.idDocumentNumberLabel")} value={idDocNumber.trim() || "—"} />
            <SummaryRow
              label={t("booking.idDocumentFileLabel")}
              value={idDocFile ? idDocFile.name : "—"}
            />
          </div>

          <div className="border border-gray-100 bg-gray-50/50 p-4 sm:p-5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-kitika-gold mb-2">
              {t("booking.stepChoiceTitle")}
            </p>
            <SummaryRow label={t("booking.typeLabel")} value={reservationTypeSummary} />
            {type === "chambre" && (
              <>
                <SummaryRow label={t("booking.roomTypeLabel")} value={roomTypeSummary} />
                <SummaryRow label={t("booking.arrivalDate")} value={formatDateDisplay(arrival, locale)} />
                <SummaryRow label={t("booking.departureDate")} value={formatDateDisplay(departure, locale)} />
                <SummaryRow
                  label={t("booking.guests")}
                  value={`${t("booking.adults")}: ${adults} · ${t("booking.children")}: ${children}`}
                />
              </>
            )}
            {type === "salle" && (
              <>
                <SummaryRow
                  label={t("booking.hallTypeLabel")}
                  value={eventType === "conference" ? t("booking.conference") : eventType === "soiree" ? t("booking.soiree") : "—"}
                />
                <SummaryRow label={t("booking.date")} value={formatDateDisplay(eventDate, locale)} />
                <SummaryRow label={t("booking.guestsCount")} value={String(guests)} />
              </>
            )}
            {type === "table" && (
              <>
                <SummaryRow label={t("booking.date")} value={formatDateDisplay(eventDate, locale)} />
                <SummaryRow label={t("booking.tablesCount")} value={String(tables)} />
                <SummaryRow label={t("booking.guestsCount")} value={String(guests)} />
              </>
            )}
          </div>

          {errors.submit ? <p className="text-red-500 text-sm">{errors.submit}</p> : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button type="button" onClick={goBack} className={btnSecondary}>
              {t("booking.back")}
            </button>
            <button type="submit" className={btnPrimary}>
              {t("booking.submit")}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
