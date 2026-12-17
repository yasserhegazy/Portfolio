import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', alignItems: 'center',
          justifyContent: 'center', background: '#0B0D10', color: '#2DD4BF',
          fontSize: 81, fontWeight: 700, fontFamily: 'sans-serif',
        }}
      >
        YH
      </div>
    ),
    size
  );
}
