import clsx from 'clsx';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

const FeatureList = [
  {
    title: 'Read online repo to generate document',
    Svg: require('@site/static/img/undraw_online-organizer_1kdy.svg').default,
    description: (
      <>
        Automatically reads an online code repository and generates documentation based on the code it finds. 
        It's great for quickly creating initial project documentation without manual effort.
      </>
    ),
  },
  {
    title: 'Step-by-step code explanation',
    Svg: require('@site/static/img/undraw_road-to-knowledge_f9zn.svg').default,
    description: (
      <>
        Provides a detailed, line-by-line breakdown of a code snippet or function. 
        It's useful for understanding complex logic, debugging, or learning a new language or framework by seeing how each part works together.
      </>
    ),
  },
  {
    title: 'Custom prompt-based documentation',
    Svg: require('@site/static/img/undraw_booking_1ztt.svg').default,
    description: (
      <>
        Allows you to generate documentation tailored to a specific request or prompt. 
        Instead of creating a standard document, you can ask for things like a "quick start guide," a "technical overview for senior developers," or an "API reference," and the system will create it for you.
      </>
    ),
  },
];

function Feature({Svg, title, description}) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <Svg className={styles.featureSvg} role="img" />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
