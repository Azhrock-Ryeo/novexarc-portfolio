import { services } from "../../../data/services";
import { Container } from "../../../components/ui/Container";
import { StarBackdrop } from "../../../components/effects/StarBackdrop";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import styles from "./ServicesSection.module.css";

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={styles.section}
    >
      <StarBackdrop />
      <Container className={styles.container}>
        <header className={styles.header}>
          <h2 id="services-heading" className={styles.heading} data-reveal="group">
            <SplitText parts={[{ text: "OUR SERVICES" }]} />
          </h2>
        </header>

        <ol className={styles.list} role="list">
          {services.map((service) => (
            <li key={service.number}>
              <article
                aria-labelledby={`service-${service.number}-title`}
                className={`${styles.service} ${
                  service.number === "01" ? styles.featured : ""
                }`}
                data-space-card
                data-reveal
              >
                <span className={styles.number} aria-hidden="true" data-stagger style={stagger(0)}>
                  {service.number}
                </span>
                <h3
                  id={`service-${service.number}-title`}
                  className={styles.title}
                  data-stagger
                  style={stagger(1)}
                >
                  {service.title}
                </h3>
                <p className={styles.description} data-stagger style={stagger(2)}>{service.description}</p>
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
