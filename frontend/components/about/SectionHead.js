"use client";

import Reveal from "@/components/about/Reveal";
import styles from "@/components/about/About.module.css";

/**
 * Eyebrow, H2 and lead paragraph that open every About section.
 */
export default function SectionHead({ eyebrow, title, lead }) {
  return (
    <Reveal className={styles.head}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 className={`${styles.h2} ${styles.serif}`}>{title}</h2>
      {lead && <p className={styles.lead}>{lead}</p>}
    </Reveal>
  );
}
