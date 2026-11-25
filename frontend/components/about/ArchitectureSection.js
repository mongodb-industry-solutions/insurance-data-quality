"use client";

import { useState } from "react";
import Reveal from "@/components/about/Reveal";
import SectionHead from "@/components/about/SectionHead";
import styles from "@/components/about/About.module.css";
import { ARCHITECTURE } from "@/lib/const/aboutContent";

const TAG_BY_KIND = {
  source: styles.tagsource,
  service: styles.tagsystem,
  db: styles.tagdatabase,
  flag: styles.tagproblem,
  app: "",
};

/**
 * Interactive architecture diagram. Selecting a node (hover, click, Enter or Space) lights up the
 * edges connected to it and swaps the detail card.
 */
export default function ArchitectureSection() {
  const [activeId, setActiveId] = useState(ARCHITECTURE.defaultNode);
  const activeNode = ARCHITECTURE.nodes.find((node) => node.id === activeId);
  const activeEdges = new Set(activeNode.edges);

  const handleKeyDown = (event, id) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setActiveId(id);
    }
  };

  return (
    <section id="about-architecture" className={`${styles.section} ${styles.tinted}`}>
      <div className={styles.container}>
        <SectionHead {...ARCHITECTURE} />
        <Reveal>
          <div className={styles.archLayout}>
            <div className={styles.diagram}>
              <svg
                className={styles.svg}
                viewBox="0 0 900 440"
                role="group"
                aria-label="Architecture diagram"
              >
                {ARCHITECTURE.edges.map((edge) => (
                  <path
                    key={edge.id}
                    d={edge.d}
                    className={`${styles.edge} ${activeEdges.has(edge.id) ? styles.edgeActive : ""}`}
                  />
                ))}
                {ARCHITECTURE.nodes.map((node) => (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={node.id === activeId}
                    aria-label={`${node.title}: ${node.sub}`}
                    className={`${styles.node} ${styles[`kind_${node.kind}`]} ${
                      node.id === activeId ? styles.nodeActive : ""
                    }`}
                    onMouseEnter={() => setActiveId(node.id)}
                    onClick={() => setActiveId(node.id)}
                    onKeyDown={(event) => handleKeyDown(event, node.id)}
                  >
                    <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="16" />
                    <text className={styles.nodeTitle} x={node.x + node.w / 2} y={node.y + node.h / 2 - 2}>
                      {node.title}
                    </text>
                    <text className={styles.nodeSub} x={node.x + node.w / 2} y={node.y + node.h / 2 + 20}>
                      {node.sub}
                    </text>
                  </g>
                ))}
              </svg>
              <p className={styles.hint}>{ARCHITECTURE.hint}</p>
            </div>

            <div key={activeId} className={`${styles.detail} ${styles.swap}`} aria-live="polite">
              <span className={`${styles.tag} ${TAG_BY_KIND[activeNode.kind]}`}>{activeNode.tag}</span>
              <h3 className={styles.serif}>{activeNode.title}</h3>
              <p className={styles.cardText}>{activeNode.text}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
