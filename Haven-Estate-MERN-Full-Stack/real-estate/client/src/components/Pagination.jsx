import { Fragment } from 'react';

export default function Pagination({ current, pages, onChange }) {
  if (pages <= 1) return null;
  const visible = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (page) => page === 1 || page === pages || Math.abs(page - current) <= 1
  );

  return (
    <nav aria-label="Property listing pages" className="d-flex justify-content-center mt-5">
      <ul className="pagination custom-pagination">
        <li className={`page-item ${current === 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onChange(current - 1)} aria-label="Previous page">
            <i className="bi bi-arrow-left" />
          </button>
        </li>
        {visible.map((page, index) => {
          const previous = visible[index - 1];
          return (
            <Fragment key={page}>
              {previous && page - previous > 1 && <li className="page-item disabled"><span className="page-link">…</span></li>}
              <li className={`page-item ${page === current ? 'active' : ''}`}>
                <button className="page-link" onClick={() => onChange(page)}>{page}</button>
              </li>
            </Fragment>
          );
        })}
        <li className={`page-item ${current === pages ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onChange(current + 1)} aria-label="Next page">
            <i className="bi bi-arrow-right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
