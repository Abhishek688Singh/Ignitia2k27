import { useState } from "react";
import Navbar from "../components/navbar/Navbar";
import MainHam from "../components/mainHam/mainHam";
import { useMainHamStore } from "../../utils/store";
import styles from "./AntaraPage.module.scss";

interface PageContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  cards: { tag: string; heading: string; body: string }[];
}

const PAGE_MAP: Record<string, PageContent> = {
  aboutus: {
    eyebrow: "THE LIMINAL ACCORD · PHILOSOPHY",
    title: "About ANTARA",
    subtitle:
      "Antara (अन्तर) means the between-space. IGNITIA refuses the false choice between roots and circuits — our festival is the living seam where nature and technology converge.",
    cards: [
      {
        tag: "ACT 01 · ORIGIN",
        heading: "The Forgotten Hour",
        body: "An unclaimed hour between day and night pulses wherever root systems mirror neural networks.",
      },
      {
        tag: "ACT 02 · REVELATION",
        heading: "The Accord",
        body: "Two inheritances — organic and digital — are discovered to be two notations of one score.",
      },
      {
        tag: "ACT 03 · RESOLUTION",
        heading: "The Liminal Bloom",
        body: "When both sides listen across the threshold, forests bioluminesce in data and circuits bloom.",
      },
    ],
  },
  events: {
    eyebrow: "FOUR DAYS · FOUR RHYTHMS",
    title: "Events & Competitions",
    subtitle:
      "Every event in IGNITIA maps to one of the four rhythms. Winners receive a biodegradable seed-object planted together at The Convergence Bloom finale.",
    cards: [
      {
        tag: "DAY I · BHOR",
        heading: "The Awakening",
        body: "Opening ceremony, sunrise sessions, inaugural procession, and classical showcases.",
      },
      {
        tag: "DAY II · JEEVAN",
        heading: "The Flourishing",
        body: "Dance battles, fashion shows, music face-offs, hackathons, and visual arts exhibitions.",
      },
      {
        tag: "DAY III · SANDHYA",
        heading: "The Sacred Transition",
        body: "Twilight pro-shows, theatre finals, and sunset audiovisual installations.",
      },
      {
        tag: "DAY IV · ANANTA",
        heading: "The Eternal Cycle",
        body: "Awards night, seed-object planting ritual, and the 22-minute Convergence Bloom finale.",
      },
    ],
  },
  register: {
    eyebrow: "DIGITAL HOOK · PRE-FESTIVAL",
    title: "The First Pulse",
    subtitle:
      "Send your first luminous pulse to join IGNITIA: ANTARA. Registration opens soon for all inter-college competitions and twilight concerts.",
    cards: [
      {
        tag: "STEP 01",
        heading: "Claim Your Rhythm",
        body: "Pick competitions across Bhor, Jeevan, Sandhya, and Ananta.",
      },
      {
        tag: "STEP 02",
        heading: "Receive The Living Token",
        body: "Every participant carries a digital pass tied to the festival's shared canopy wall.",
      },
    ],
  },
  sponsors: {
    eyebrow: "PARTNERSHIPS · NARRATIVE TIERS",
    title: "Sponsors of The Accord",
    subtitle:
      "Brands enter IGNITIA not as billboards outside the story, but as active strata inside the universe.",
    cards: [
      {
        tag: "TITLE TIER",
        heading: "The Accords",
        body: "For cloud, semiconductor, and telecom leaders brokering the convergence of nature and signal.",
      },
      {
        tag: "CO-PRESENTING",
        heading: "The Living Stages",
        body: "For lifestyle and energy partners fueling the flourishing canopy of competitions.",
      },
      {
        tag: "POWERED-BY",
        heading: "The First Pulses",
        body: "For EV, fintech, and education brands awakening the next generation at dawn.",
      },
    ],
  },
  contact: {
    eyebrow: "CONNECT · ORGANIZING TEAM",
    title: "Contact IGNITIA",
    subtitle:
      "Reach out to the IGNITIA Website, Design, Events, and Sponsorship teams to collaborate on ANTARA.",
    cards: [
      {
        tag: "WEB & TECH",
        heading: "Website Head",
        body: "Digital experience, registration portal, interactive First Pulse wall, and performance.",
      },
      {
        tag: "OPERATIONS",
        heading: "Core Committee",
        body: "Hospitality, campus logistics, stage production, and inter-college outreach.",
      },
    ],
  },
};

export default function AntaraPage({
  routeKey,
  goToPage,
}: {
  routeKey: string;
  goToPage: (path: string) => void;
}) {
  const isMainHamOpen = useMainHamStore((state) => state.isMainHamOpen);
  const setIsMainHamOpen = useMainHamStore((state) => state.setMainHamOpen);
  const [pulseCount, setPulseCount] = useState(5);

  const content: PageContent = PAGE_MAP[routeKey] ?? {
    eyebrow: "IGNITIA · ANTARA",
    title: routeKey.replace(/([A-Z])/g, " $1").toUpperCase(),
    subtitle:
      "Part of IGNITIA: ANTARA — The Liminal Accord. Where the petal learns to compute, and the circuit learns to bloom.",
    cards: [
      {
        tag: "PREVIEW",
        heading: "Coming Into Bloom",
        body: "Full interactive content for this section is being prepared for the festival launch.",
      },
    ],
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <div
        className={
          isMainHamOpen
            ? `${styles.mainHamContainer} ${styles.mainHamOpen}`
            : styles.mainHamContainer
        }
      >
        <div onClick={() => setIsMainHamOpen(false)} />
        <div className={styles.showMainHam}>
          <MainHam goToPage={goToPage} />
        </div>
      </div>

      <main className={styles.container}>
        <p className={styles.eyebrow}>{content.eyebrow}</p>
        <h1 className={styles.title}>{content.title}</h1>
        <p className={styles.subtitle}>{content.subtitle}</p>

        {routeKey === "register" && (
          <section className={styles.pulseBox}>
            <span className={styles.cardTag}>INTERACTIVE PROTOTYPE</span>
            <h2 className={styles.cardHeading}>
              Send Your First Pulse ({pulseCount} luminous seeds active)
            </h2>
            <div className={styles.pulseRow}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => setPulseCount((c) => c + 1)}
              >
                Send First Pulse
              </button>
            </div>
            <div className={styles.pulseDots} aria-hidden>
              {Array.from({ length: Math.min(pulseCount, 24) }).map((_, i) => (
                <span key={i} className={styles.pulseDot} />
              ))}
            </div>
          </section>
        )}

        <div className={styles.cardsGrid}>
          {content.cards.map((card) => (
            <article key={card.heading} className={styles.card}>
              <span className={styles.cardTag}>{card.tag}</span>
              <h2 className={styles.cardHeading}>{card.heading}</h2>
              <p className={styles.cardBody}>{card.body}</p>
            </article>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => goToPage("/")}
          >
            Return to Threshold
          </button>
        </div>
      </main>
    </div>
  );
}

