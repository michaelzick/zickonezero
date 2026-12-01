import CaseStudyPage from '../src/components/caseStudy/CaseStudyPage';
import { RACKLOOSE_CASE_STUDY } from '../src/components/rackloose/caseStudyData';
import Seo from '../src/components/Seo';
import { breadcrumbJsonLd, softwareApplicationJsonLd } from '../src/lib/seo';

const TITLE = 'Rackloose: Modular Synth in the Browser';
const DESCRIPTION = RACKLOOSE_CASE_STUDY.intro.summary;
const PATH = '/rackloose/';
// rackloose.com's own share card, copied from the rackloose repo's public/rackloose-card.png.
const OG_IMAGE = {
  src: '/img/og/rackloose-card.png',
  alt: 'Rackloose, modular synthesizer: Small studio. Endless possibilities. Beside it, the studio window with SONATA’s open grand above SERENADE’s string orchestra.',
};

const RackloosePage = () => (
  <>
    <Seo
      title={TITLE}
      description={DESCRIPTION}
      path={PATH}
      type='article'
      ogImage={OG_IMAGE.src}
      ogImageAlt={OG_IMAGE.alt}
      ogImageWidth={1200}
      ogImageHeight={630}
      jsonLd={[
        softwareApplicationJsonLd({
          name: 'Rackloose',
          description: DESCRIPTION,
          path: PATH,
          appUrl: 'https://www.rackloose.com/',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Web',
          image: OG_IMAGE.src,
        }),
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Rackloose', path: PATH },
        ]),
      ]}
    />
    <CaseStudyPage study={RACKLOOSE_CASE_STUDY} />
  </>
);

export default RackloosePage;
