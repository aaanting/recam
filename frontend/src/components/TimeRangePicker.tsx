import { useState } from "react";
import styles from "./TimeRangePicker.module.css";

const timeOptions: number[] = [];
for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
  timeOptions.push(minutes);
}

function formatTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period = hour24 < 12 ? "AM" : "PM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

type TimeRangePickerProps = {
  startTime: number | null;
  endTime: number | null;
  onConfirm: (startTime: number, endTime: number) => void;
};

function TimeRangePicker({
  startTime,
  endTime,
  onConfirm,
}: TimeRangePickerProps) {
  const [open, setOpen] = useState(false);

  const [draftStart, setDraftStart] = useState("");
  const [draftEnd, setDraftEnd] = useState("");

  const endOptions = timeOptions.filter(
    (minutes) => minutes > Number(draftStart),
  );

  function handleOpen() {
    setDraftStart(startTime === null ? "" : String(startTime));
    setDraftEnd(endTime === null ? "" : String(endTime));
    setOpen(!open);
  }

  function handleStartChange(value: string) {
    setDraftStart(value);

    if (draftEnd !== "" && Number(draftEnd) <= Number(value)) {
      setDraftEnd("");
    }
  }

  function handleConfirm() {
    onConfirm(Number(draftStart), Number(draftEnd));
    setOpen(false);
  }

  const boxText =
    startTime !== null && endTime !== null
      ? `${formatTime(startTime).replace(" ", "")}-${formatTime(endTime).replace(" ", "")}`
      : "";

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={open ? `${styles.box} ${styles.boxOpen}` : styles.box}
        onClick={handleOpen}
      >
        {boxText || <span className={styles.placeholder}>Select Time</span>}
      </button>

      {open && (
        <div className={styles.panel}>
          <div className={styles.selects}>
            <label className={styles.field}>
              Start time
              <select
                value={draftStart}
                onChange={(e) => handleStartChange(e.target.value)}
              >
                <option value="">--</option>
                {/* The last option (11:45 PM) is left out: no end time can be later */}
                {timeOptions.slice(0, -1).map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {formatTime(minutes)}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              End time
              <select
                value={draftEnd}
                onChange={(e) => setDraftEnd(e.target.value)}
                disabled={draftStart === ""}
              >
                <option value="">--</option>
                {endOptions.map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {formatTime(minutes)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="button"
            className={styles.confirmButton}
            onClick={handleConfirm}
            disabled={draftStart === "" || draftEnd === ""}
          >
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}

export default TimeRangePicker;
