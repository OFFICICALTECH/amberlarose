import { useEffect } from 'react';

export function useScrollAnimation() {
  useEffect(() => {
    // Create intersection observer for scroll animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Add animation class when element comes into view
            entry.target.classList.add('in-view');
            // Optional: stop observing after animation
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px',
      }
    );
    // Observe all sections and animate-on-scroll elements
    const sections = document.querySelectorAll('section, article, [data-animate-on-scroll]');
    sections.forEach((el) => {
      el.classList.add('animate-on-scroll');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}

// Add stagger animation to grid items
export function useStaggerAnimation() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Add in-view class to trigger animations
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const grids = document.querySelectorAll('.animate-stagger');
    grids.forEach((grid) => {
      observer.observe(grid);
    });

    return () => observer.disconnect();
  }, []);
}
