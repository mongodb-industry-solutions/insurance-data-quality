"use client";

import { Button } from "@via-ds/components/button";
import Reveal from "@/components/about/Reveal";
import SectionHead from "@/components/about/SectionHead";
import { useStageStepper } from "@/components/about/useStageStepper";
import styles from "@/components/about/About.module.css";
import { FLOW } from "@/lib/const/aboutContent";

/**
 * Auto-playing walkthrough of the migration, one step at a time. Colour shows who acts:
 * backend (green), MongoDB (navy), reviewer (yellow).
 */
export default function FlowSection() {
  const { index, isPlaying, handleSelect, handleToggle } = useStageStepper(FLOW.stages.length);
  const stage = FLOW.stages[index];

  return (
    <section id="about-flow" className={styles.section}>
      <div className={styles.container}>
        <SectionHead {...FLOW} />
        <Reveal>
          <div className={styles.stepper} role="list">
            {FLOW.stages.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="listitem"
                aria-current={i === index ? "step" : undefined}
                className={`${styles.step} ${styles[`actor${item.actor}`] ?? ""} ${
                  i < index ? styles.stepDone : ""
                } ${i === index ? styles.stepActive : ""}`}
                onClick={() => handleSelect(i)}
              >
                <span className={styles.stepCircle}>{i + 1}</span>
                <span className={styles.stepName}>{item.name}</span>
              </button>
            ))}
          </div>

          <div key={stage.id} className={`${styles.stageBody} ${styles.swap}`} aria-live="polite">
            <div className={styles.stageMeta}>
              <span className={`${styles.tag} ${styles[`tag${stage.actor}`]}`}>{stage.actorLabel}</span>
              {stage.planned && <span className={`${styles.tag} ${styles.tagplanned}`}>Coming soon</span>}
            </div>
            <p>{stage.text}</p>
          </div>

          <div className={styles.player}>
            <Button onPress={handleToggle}>{isPlaying ? "Pause" : "Play"}</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
