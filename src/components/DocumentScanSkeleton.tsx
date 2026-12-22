import React from 'react';

const DUMMY_LINES = [
  { w: '32%', bold: true },
  { w: '72%' },
  { w: '58%' },
  { w: '64%' },
  { w: '90%' },
  { w: '76%' },
  { w: '48%' },
  { w: '84%' },
  { w: '38%' },
  { w: '66%' },
  { w: '72%' },
  { w: '52%' },
];

export const DocumentScanSkeleton: React.FC = () => (
  <div className="relative min-h-[360px]">
    <div className="paper-face px-6 py-7 md:px-8 space-y-3">
      <div className="shimmer-dark rounded-lg h-4 w-[40%]" />
      {DUMMY_LINES.map((l, i) =>
        l.bold ? (
          <div key={i} className="shimmer-dark rounded-md h-3 w-[85%]" style={{ marginTop: '14px' }} />
        ) : (
          <div key={i} className="shimmer-dark rounded-md h-[7px]" style={{ width: l.w }} />
        )
      )}
    </div>
  </div>
);