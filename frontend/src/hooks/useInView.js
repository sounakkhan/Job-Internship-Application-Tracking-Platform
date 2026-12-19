import { useEffect, useRef, useState } from 'react';

const OPTIONS = { threshold: 0.15 };
const supportsObserver = typeof IntersectionObserver !== 'undefined';

// Returns [ref, seen]. `seen` flips to true once the element scrolls into view.
export default function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(!supportsObserver);

  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    }, OPTIONS);
    observer.observe(node);
    return () => observer.disconnect();
  }, [seen]);

  return [ref, seen];
}
