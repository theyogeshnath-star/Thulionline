import { CinematicLink, StoryNarrateScene } from '../../motion';

export function StoryPage() {
  return (
    <main id="main-content" className="wrap screen">
      <div className="shopgrid">
        <div>
          <p className="tiny">
            <span lang="ta">வேர்கள்</span> · Roots
          </p>
          <h1>
            Tradition
            <br />
            has a future.
          </h1>
          <p className="intro">
            Thuli is our working name for a new Tamil-rooted personal care
            brand. Authentic Aroma is the first product in a collection built
            around everyday care.
          </p>
          <p className="details">
            Paati represents the warmth and energy of our heritage, presented in
            a fresh, minimal visual language.
          </p>
          <CinematicLink className="btn" to="/product/authentic-aroma">
            Discover the oil
          </CinematicLink>
        </div>

        <div className="hero-art">
          <StoryNarrateScene ariaLabel="Paati narrating her traditional herbal oil-making story to seated Tamil children beside a kolam and brass lamp" />
        </div>
      </div>
    </main>
  );
}
