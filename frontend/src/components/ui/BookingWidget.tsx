"use client";

import { useState, useMemo } from "react";
import countryList from "react-select-country-list";
import { useLanguage } from "@/contexts/LanguageContext";

const inputBase =
  "kitika-field w-full px-4 py-3 border font-(--font-body) focus:border-kitika-gold focus:ring-1 focus:ring-kitika-gold outline-none";
const inputError = "border-red-500";
const inputOk = "border-gray-300";
const btnSubmit =
  "kitika-field w-full px-6 py-3 bg-kitika-gold text-white font-medium hover:bg-kitika-gold-hover transition-colors";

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
  icon: "user" | "mail" | "phone" | "globe" | "calendar";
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
  };
  const posClass = position === "left" ? "left-3" : "right-3";
  return (
    <span className={`absolute ${posClass} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`}>
      {icons[icon]}
    </span>
  );
}

function FieldRow({
  id,
  label,
  error,
  children,
  icon,
  iconPosition = "left",
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  icon?: "user" | "mail" | "phone" | "globe" | "calendar";
  iconPosition?: "left" | "right";
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 sm:w-28 sm:pt-3 shrink-0">
        {label}
      </label>
      <div className="flex-1 min-w-0 relative">
        {children}
        {icon && <InputIcon icon={icon} position={iconPosition} />}
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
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

export function BookingWidget({ initialType, initialRoomType }: { initialType?: ReservationType; initialRoomType?: RoomType } = {}) {
  const { t } = useLanguage();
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

  const validate = () => {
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
    if (!validate()) return;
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

  const inputWithIcon = (position: "left" | "right") =>
    position === "left" ? "pl-10 pr-4" : "pr-10 pl-4";

  return (
    <form
      className="kitika-form-card p-8 lg:p-10 xl:p-12"
      onSubmit={handleSubmit}
    >
      <h3 className="font-(--font-title) text-xl text-gray-900 mb-6">{t("booking.title")}</h3>

      <div className="mb-6">
        <label htmlFor="reservation-type" className="block text-sm font-medium text-gray-700 mb-2">
          {t("booking.typeLabel")}
        </label>
        <select
          id="reservation-type"
          value={type}
          onChange={(e) => {
            const next = e.target.value as ReservationType;
            setType(next);
            if (next !== "salle") setEventType("");
            setErrors({});
          }}
          className={`${inputBase} pr-4 cursor-pointer border-gray-300`}
          aria-label={t("booking.typeAria")}
        >
          {reservationTypes.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.labelKey)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {type === "chambre" && (
            <div key="chambre" className="space-y-4">
              <FieldRow id="roomType" label={t("booking.roomTypeLabel")} error={errors.roomType}>
                <select
                  id="roomType"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as RoomType)}
                  className={`${inputBase} pl-4 pr-4 cursor-pointer ${inputOk}`}
                  aria-label={t("booking.roomTypeAria")}
                >
                  {roomTypes.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.labelKey)}
                    </option>
                  ))}
                </select>
              </FieldRow>
              <FieldRow id="arrival" label={t("booking.arrivalDate")} error={errors.arrival} icon="calendar" iconPosition="right">
                <input
                  id="arrival"
                  type="date"
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  className={`${inputBase} ${inputWithIcon("right")} ${errors.arrival ? inputError : inputOk}`}
                  min={new Date().toISOString().split("T")[0]}
                />
              </FieldRow>
              <FieldRow id="departure" label={t("booking.departureDate")} error={errors.departure} icon="calendar" iconPosition="right">
                <input
                  id="departure"
                  type="date"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className={`${inputBase} ${inputWithIcon("right")} ${errors.departure ? inputError : inputOk}`}
                  min={arrival || new Date().toISOString().split("T")[0]}
                />
              </FieldRow>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <label className="block text-sm font-medium text-gray-700 sm:w-28 sm:pt-3 shrink-0">{t("booking.guests")}</label>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <label htmlFor="adults" className="text-xs text-gray-500">{t("booking.adults")}</label>
                    <input
                      id="adults"
                      type="number"
                      min={1}
                      max={10}
                      value={adults}
                      onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value) || 1))}
                      className="kitika-field w-14 px-2 py-3 border border-gray-300 font-(--font-body) text-center"
                      aria-label={t("booking.adultsAria")}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor="children" className="text-xs text-gray-500">{t("booking.children")}</label>
                    <input
                      id="children"
                      type="number"
                      min={0}
                      max={10}
                      value={children}
                      onChange={(e) => setChildren(Math.max(0, parseInt(e.target.value) || 0))}
                      className="kitika-field w-14 px-2 py-3 border border-gray-300 font-(--font-body) text-center"
                      aria-label={t("booking.childrenAria")}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === "salle" && (
            <div key="salle" className="space-y-4">
              <FieldRow id="hall-type" label={t("booking.hallTypeLabel")} error={errors.hallType}>
                <select
                  id="hall-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as "conference" | "soiree" | "")}
                  className={`${inputBase} pl-4 pr-4 cursor-pointer ${errors.hallType ? inputError : inputOk}`}
                  aria-label={t("booking.hallTypeAria")}
                >
                  <option value="">{t("booking.select")}</option>
                  <option value="conference">{t("booking.conference")}</option>
                  <option value="soiree">{t("booking.soiree")}</option>
                </select>
              </FieldRow>
              <FieldRow id="eventDate-salle" label={t("booking.date")} error={errors.eventDate} icon="calendar" iconPosition="right">
                <input
                  id="eventDate-salle"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className={`${inputBase} ${inputWithIcon("right")} ${errors.eventDate ? inputError : inputOk}`}
                  min={new Date().toISOString().split("T")[0]}
                  aria-label={t("booking.eventDateAria")}
                />
              </FieldRow>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <label htmlFor="guests-salle" className="block text-sm font-medium text-gray-700 sm:w-28 sm:pt-3 shrink-0">
                  {t("booking.guestsCount")}
                </label>
                <input
                  id="guests-salle"
                  type="number"
                  min={1}
                  max={500}
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, parseInt(e.target.value) || 1))}
                  className={`kitika-field w-24 px-4 py-3 border font-(--font-body) ${inputOk}`}
                  aria-label={t("booking.guestsCountAria")}
                />
              </div>
            </div>
          )}

          {type === "table" && (
            <div key="table" className="space-y-4">
              <FieldRow id="eventDate-table" label={t("booking.date")} error={errors.eventDate} icon="calendar" iconPosition="right">
                <input
                  id="eventDate-table"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className={`${inputBase} ${inputWithIcon("right")} ${errors.eventDate ? inputError : inputOk}`}
                  min={new Date().toISOString().split("T")[0]}
                  aria-label={t("booking.bookingDateAria")}
                />
              </FieldRow>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <label htmlFor="tables" className="block text-sm font-medium text-gray-700 sm:w-28 sm:pt-3 shrink-0">
                  {t("booking.tablesCount")}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTables(Math.max(1, tables - 1))}
                    className="kitika-field w-10 h-10 border border-gray-300 flex items-center justify-center font-medium hover:bg-gray-50"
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
                    onChange={(e) => setTables(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                    className="kitika-field w-14 px-2 py-3 border border-gray-300 font-(--font-body) text-center"
                    aria-label={t("booking.tablesCountAria")}
                  />
                  <button
                    type="button"
                    onClick={() => setTables(Math.min(20, tables + 1))}
                    className="kitika-field w-10 h-10 border border-gray-300 flex items-center justify-center font-medium hover:bg-gray-50"
                    aria-label={t("booking.increaseTablesAria")}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <label htmlFor="guests" className="block text-sm font-medium text-gray-700 sm:w-28 sm:pt-3 shrink-0">
                  {t("booking.guestsCount")}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    className="kitika-field w-10 h-10 border border-gray-300 flex items-center justify-center font-medium hover:bg-gray-50"
                    aria-label={t("booking.decreaseGuestsAria")}
                  >
                    −
                  </button>
                  <input
                    id="guests"
                    type="number"
                    min={1}
                    max={50}
                    value={guests}
                    onChange={(e) => setGuests(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                    className="kitika-field w-14 px-2 py-3 border border-gray-300 font-(--font-body) text-center"
                    aria-label={t("booking.guestsCountAria")}
                  />
                  <button
                    type="button"
                    onClick={() => setGuests(Math.min(50, guests + 1))}
                    className="kitika-field w-10 h-10 border border-gray-300 flex items-center justify-center font-medium hover:bg-gray-50"
                    aria-label={t("booking.increaseGuestsAria")}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}

        <div className="border-t border-kitika-gold/20 pt-6 mt-6">
          <p className="text-sm font-medium text-gray-700 mb-4">{t("booking.personalInfo")}</p>
          <div className="space-y-4">
            <FieldRow id="fullName" label={t("booking.fullName")} error={errors.fullName} icon="user">
              <input
                id="fullName"
                type="text"
                placeholder={t("booking.fullNamePlaceholder")}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`${inputBase} ${inputWithIcon("left")} ${errors.fullName ? inputError : inputOk}`}
              />
            </FieldRow>
            <FieldRow id="nationality" label={t("booking.nationality")} error={errors.nationality} icon="globe">
              <select
                id="nationality"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className={`${inputBase} pl-10 pr-4 cursor-pointer ${errors.nationality ? inputError : inputOk}`}
                aria-label={t("booking.nationality")}
              >
                <option value="">{t("booking.nationalityPlaceholder")}</option>
                {countryOptions.map((opt: { value: string; label: string }) => (
                  <option key={opt.value} value={opt.label}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FieldRow>
            <FieldRow id="email" label={t("booking.email")} error={errors.email} icon="mail">
              <input
                id="email"
                type="email"
                placeholder={t("booking.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputBase} ${inputWithIcon("left")} ${errors.email ? inputError : inputOk}`}
              />
            </FieldRow>
            <FieldRow id="phone" label={t("booking.phone")} error={errors.phone} icon="phone">
              <input
                id="phone"
                type="tel"
                placeholder={t("booking.phonePlaceholder")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${inputBase} ${inputWithIcon("left")} ${errors.phone ? inputError : inputOk}`}
              />
            </FieldRow>

            <div className="border-t border-kitika-gold/15 pt-6 mt-2">
              <p className="text-sm font-medium text-gray-700 mb-4">{t("booking.idDocumentSectionTitle")}</p>
              <FieldRow id="idDocType" label={t("booking.idDocumentLabel")} error={errors.idDocType}>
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
                  className={`${inputBase} pl-4 pr-4 cursor-pointer ${errors.idDocType ? inputError : inputOk}`}
                  aria-label={t("booking.idDocumentLabel")}
                >
                  <option value="">{t("booking.idDocumentPlaceholder")}</option>
                  <option value="passport">{t("booking.idDocPassport")}</option>
                  <option value="national_id">{t("booking.idDocNationalId")}</option>
                  <option value="driver_license">{t("booking.idDocDriver")}</option>
                  <option value="professional_card">{t("booking.idDocProfessional")}</option>
                </select>
              </FieldRow>
              {idDocType ? (
                <>
                  <FieldRow id="idDocNumber" label={t("booking.idDocumentNumberLabel")} error={errors.idDocNumber}>
                    <input
                      id="idDocNumber"
                      type="text"
                      autoComplete="off"
                      placeholder={t("booking.idDocumentNumberPlaceholder")}
                      value={idDocNumber}
                      onChange={(e) => setIdDocNumber(e.target.value)}
                      className={`${inputBase} pl-4 ${errors.idDocNumber ? inputError : inputOk}`}
                    />
                  </FieldRow>
                  <FieldRow id="idDocFile" label={t("booking.idDocumentFileLabel")} error={errors.idDocFile}>
                    <div>
                      <input
                        id="idDocFile"
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.svg,application/pdf,image/png,image/jpeg,image/svg+xml"
                        onChange={handleIdDocFileChange}
                        className={`block w-full text-sm ${errors.idDocFile ? inputError : ""}`}
                        aria-label={t("booking.idDocumentFileLabel")}
                      />
                      <p className="text-xs text-gray-500 mt-1">{t("booking.idDocumentFileHint")}</p>
                    </div>
                  </FieldRow>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pt-2">
          {errors.submit && <p className="text-red-500 text-sm mb-3">{errors.submit}</p>}
          <button type="submit" className={btnSubmit}>
            {t("booking.submit")}
          </button>
        </div>
      </div>
      <p className="text-sm text-gray-600 mt-4">
        {t("booking.priorityNumber")}{" "}
        <a href="tel:+23672401919" className="text-kitika-gold font-medium hover:underline">
          +236 72 40 19 19
        </a>
      </p>
    </form>
  );
}
