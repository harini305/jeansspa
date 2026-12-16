import { useEffect, useState } from 'react';

// True once the element reaches the screen, so photos a visitor may never see are not requested.
export function useNear(ref) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return near;
}
