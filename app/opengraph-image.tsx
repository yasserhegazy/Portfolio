import { ImageResponse } from 'next/og';

export const alt = 'Yasser Hegazy · AI Product Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const metrics = [
  ['1,000+', 'daily users'],
  ['~49%', 'AWS savings found'],
  ['~93%', 'storage cut'],
];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          justifyContent: 'space-between', background: '#0A0E17', color: '#F4F6F8',
          padding: 80, fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', width: 80, height: 6, background: '#60A5FA' }} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -2 }}>Yasser Hegazy</div>
          <div style={{ fontSize: 40, color: '#60A5FA', marginTop: 12 }}>AI Product Engineer</div>
        </div>
        <div style={{ display: 'flex', gap: 56 }}>
          {metrics.map(([v, l]) => (
            <div key={l} style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 56, fontWeight: 700, color: '#60A5FA' }}>{v}</div>
              <div style={{ fontSize: 26, color: '#9AA4AF' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
