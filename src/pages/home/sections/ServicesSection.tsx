import { home } from "../../../data/home";
import { services as builtInServices } from "../../../data/services";
import { useText } from "../../../lib/content";
import { edit } from "../../../lib/editable";
import { Container } from "../../../components/ui/Container";
import { StarBackdrop } from "../../../components/effects/StarBackdrop";
import { SplitText, stagger } from "../../../components/motion/SplitText";
import styles from "./ServicesSection.module.css";

export function ServicesSection() {
  const { heading } = useText("home.services", home.services);
  const services = useText("home.services.items", builtInServices);
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={styles.section}
    >
      <StarBackdrop />
      <Container className={styles.container}>
        <header className={styles.header}>
          <h2 id="services-heading" className={styles.heading} data-reveal="group" {...edit("home.services.heading")}>
            <SplitText parts={[{ text: heading }]} />
          </h2>
        </header>

        <ol className={styles.list} role="list">
          {services.map((service, index) => (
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
                  {...edit(`home.services.items.${index}.title`)}
                >
                  {service.title}
                </h3>
                <p className={styles.description} data-stagger style={stagger(2)} {...edit(`home.services.items.${index}.description`)}>{service.description}</p>
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
