export default function MySkyPage() {
  return (
    <div id="page-my-sky" className="page active mysky-page">
      <div className="mysky-frame-wrap">
        <iframe
          src="https://stellarium-web.org/"
          title="My Sky — Interactive Stellarium Star Map"
          className="mysky-iframe"
          allow="geolocation; fullscreen"
          allowFullScreen
        />
      </div>
    </div>
  );
}
