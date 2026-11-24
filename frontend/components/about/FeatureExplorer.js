"use client";

import { useState } from "react";
import Reveal from "@/components/about/Reveal";
import SectionHead from "@/components/about/SectionHead";
import styles from "@/components/about/About.module.css";
import { FEATURES } from "@/lib/const/aboutContent";

const pad = (n) => String(n + 1).padStart(2, "0");

/**
 * Dark "Why MongoDB" section: a vertical tab list on the left and a detail panel on the right.
 */
export default function FeatureExplorer() {
  const [activeId, setActiveId] = useState(FEATURES.items[0].id);
  const activeIndex = FEATURES.items.findIndex((item) => item.id === activeId);
  const active = FEATURES.items[activeIndex];

  return (
    <section id="about-why-mongodb" className={`${styles.section} ${styles.dark}`}>
      <div className={styles.container}>
        <SectionHead {...FEATURES} />
        <Reveal>
          <div className={styles.explorer}>
            <div className={styles.tabs} role="tablist" aria-label="Why MongoDB">
              {FEATURES.items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === activeId}
                  className={`${styles.featureTab} ${item.id === activeId ? styles.featureTabActive : ""}`}
                  onClick={() => setActiveId(item.id)}
                >
                  <span className={`${styles.featureIndex} ${styles.serif}`}>{pad(i)}</span>
                  <span>
                    <span className={styles.featureTabTitle}>{item.title}</span>
                    <br />
                    <span className={styles.featureTabSummary}>{item.summary}</span>
                  </span>
                </button>
              ))}
            </div>

            <div key={active.id} role="tabpanel" className={`${styles.panel} ${styles.swap}`}>
              <span className={`${styles.panelGhost} ${styles.serif}`} aria-hidden="true">
                {pad(activeIndex)}
              </span>
              <h3 className={styles.serif}>{active.title}</h3>
              <p>{active.text}</p>
              <div className={styles.inDemo}>
                In this demo <code className={styles.code}>{active.code}</code>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
