"use client";

import { Button } from "@via-ds/components/button";
import Reveal from "@/components/about/Reveal";
import SectionHead from "@/components/about/SectionHead";
import styles from "@/components/about/About.module.css";
import { DATA_MODEL, GOVERNANCE, HERO, PROBLEM, STACK } from "@/lib/const/aboutContent";

/**
 * Opening surface: the use case in one statement and two actions.
 */
export function HeroSection({ onBackToDemo, onSeeArchitecture }) {
  return (
    <section className={`${styles.section} ${styles.hero}`}>
      <div className={styles.container}>
        <Reveal className={styles.head}>
          <p className={styles.eyebrow}>{HERO.eyebrow}</p>
          <h1 className={`${styles.h1} ${styles.serif}`}>{HERO.title}</h1>
        </Reveal>
        <Reveal>
          <p className={styles.heroLead}>{HERO.lead}</p>
          <div className={styles.actions}>
            <Button variant="primary" onPress={onSeeArchitecture}>
              See how it works
            </Button>
            <Button onPress={onBackToDemo}>Back to the demo</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Three staggered cards on what goes wrong with a legacy export. */
export function ProblemSection() {
  return (
    <section id="about-problem" className={`${styles.section} ${styles.afterHero}`}>
      <div className={styles.container}>
        <SectionHead {...PROBLEM} />
        <div className={styles.grid3}>
          {PROBLEM.cards.map((card, i) => (
            <Reveal key={card.title} delay={i * 90}>
              <div className={`${styles.card} ${styles.problemCard}`}>
                <h3 className={`${styles.cardTitle} ${styles.serif}`}>{card.title}</h3>
                <p className={styles.cardText}>{card.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The two collections side by side, joined by an animated bridge for the planned fix and release. */
export function DataModelSection() {
  const [policies, quarantine] = DATA_MODEL.cards;
  const renderCard = (card) => (
    <div className={`${styles.dbCard} ${styles[`db${card.actor}`] ?? ""}`}>
      <span className={`${styles.tag} ${styles[`tag${card.actor}`]}`}>{card.title}</span>
      <p className={styles.cardText} style={{ margin: "14px 0 18px" }}>
        {card.text}
      </p>
      <div className={styles.chipRow}>
        {card.chips.map((chip) => (
          <span key={chip} className={styles.chip}>
            {chip}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <section id="about-data-model" className={styles.section}>
      <div className={styles.container}>
        <SectionHead {...DATA_MODEL} />
        <Reveal>
          <div className={styles.modelRow}>
            {renderCard(quarantine)}
            <div className={styles.bridge}>
              <div className={styles.bridgeLine} />
              <span className={styles.bridgePill}>{DATA_MODEL.bridge}</span>
              <span className={styles.bridgeNote}>{DATA_MODEL.bridgeNote}</span>
              <div className={styles.bridgeLine} />
            </div>
            {renderCard(policies)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Four numbered cards on what makes the migration accountable. */
export function GovernanceSection() {
  return (
    <section id="about-governance" className={`${styles.section} ${styles.tinted}`}>
      <div className={styles.container}>
        <SectionHead {...GOVERNANCE} />
        <div className={styles.grid4}>
          {GOVERNANCE.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 80}>
              <div className={styles.card}>
                <div className={`${styles.number} ${styles.serif}`}>{i + 1}</div>
                <h3 className={`${styles.cardTitle} ${styles.serif}`}>{item.title}</h3>
                <p className={styles.cardText}>{item.text}</p>
                {item.planned && (
                  <span className={`${styles.tag} ${styles.tagplanned}`} style={{ marginTop: 14 }}>
                    Coming soon
                  </span>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Technology chips and the closing call to action. */
export function StackSection({ onStart }) {
  return (
    <section id="about-stack" className={styles.section}>
      <div className={styles.container}>
        <SectionHead eyebrow={STACK.eyebrow} title={STACK.title} />
        <Reveal>
          <div className={styles.chipRow}>
            {STACK.chips.map((chip) => (
              <span key={chip} className={`${styles.chip} ${styles.stackChip}`}>
                {chip}
              </span>
            ))}
          </div>
        </Reveal>
        <Reveal>
          <div className={styles.cta}>
            <div>
              <h2 className={styles.serif}>{STACK.cta.title}</h2>
              <p>{STACK.cta.text}</p>
            </div>
            <Button variant="primary" onPress={onStart}>
              {STACK.cta.button}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
