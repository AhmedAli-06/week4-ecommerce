export default function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div className="col-4" key={i}>
          <div className="card">
            <div className="sk sk-img" />
            <div className="sk sk-line" style={{ width: '45%', marginTop: 12 }} />
            <div className="sk sk-line" />
            <div className="sk sk-line" style={{ width: '65%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}