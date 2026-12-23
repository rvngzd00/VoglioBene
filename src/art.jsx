import { useId } from "react";

export function Wordmark() {
  const id = useId();
  return (
    <svg
      className="wordmark"
      aria-hidden="true"
      viewBox="0 0 182 74"
      fill="currentColor"
    >
      <path id={id} fill="none" d="M 9,55 Q 90,-12 173,55" />
      <text letterSpacing="1.25" fontSize="20.5" fontWeight="590">
        <textPath href={"#" + id} startOffset="50%" textAnchor="middle">
          VOGLIO BENE
        </textPath>
      </text>{" "}
      <text
        y="58"
        x="91"
        textAnchor="middle"
        fontSize="21"
        fontFamily="Georgia,serif"
        fontStyle="italic"
      >
        Osteria
      </text>
    </svg>
  );
}

export function Heart() {
  return (
    <svg
      className="heart"
      aria-hidden="true"
      viewBox="0 0 92 87"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        strokeWidth="4.3"
        d="M42 77C28 61 -6 33 9 16Q24 1 43 40C48 25 64 -3 79 9C97 22 57 64 43 78Z"
      />
      <path
        strokeWidth="2"
        d="M45 81Q-5 32 12 13M44 37Q64 -5 81 11Q96 26 45 76"
      />
    </svg>
  );
}

export function Tomato() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M42 27C18 23 5 41 10 62C13 80 37 92 53 89C74 90 91 77 91 55C91 37 81 24 61 24" />
      <path
        d="M47 29Q39 19 24 18Q38 17 45 21Q43 14 46 8L50 9Q48 18 53 24Q62 14 81 13Q65 19 61 28Q73 29 78 39Q65 33 55 34Q48 49 33 51Q43 44 44 35Q32 37 19 43Q27 31 47 29Z"
        fill="currentColor"
      />
      <path d="M18 53Q15 70 35 80M23 58Q23 68 33 73M54 83Q79 80 83 63M77 72L79 65M69 77L73 70M29 57L31 63" />
    </svg>
  );
}

export function Stamp() {
  return (
    <div className="stamp" aria-hidden="true">
      <svg viewBox="0 0 130 130" fill="currentColor">
        <defs>
          <path id="curve1" d="M 14,65 A 51,51 0 0 1 116,65" />
          <path id="curve2" d="M 8,65 A 57,57 0 0 0 122,65" />
        </defs>
        <circle
          cx="65"
          cy="65"
          r="63"
          stroke="currentColor"
          strokeWidth="1.3"
          fill="none"
        />
        <circle
          cx="65"
          cy="65"
          r="44"
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
        />
        <text
          textAnchor="middle"
          letterSpacing="2.25"
          fontWeight="650"
          fontSize="11"
        >
          <textPath href="#curve1" startOffset="50%">
            FATTO CON
          </textPath>
          <textPath href="#curve2" startOffset="50%">
            AMORE
          </textPath>
        </text>
        <text fontSize="17" y="71" x="4">
          ✶
        </text>
        <text fontSize="17" y="71" x="111">
          ✶
        </text>
      </svg>
      <Tomato />
    </div>
  );
}

export function Pointer() {
  return (
    <svg
      viewBox="0 0 96 77"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 68Q60 75 84 7M65 19Q78 13 85 5L89 27" />
    </svg>
  );
}
export function Instagram() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" rx="5.5" width="18" height="18" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
