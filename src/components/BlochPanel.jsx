import { Component, lazy, Suspense, useState } from 'react';
import { blochVector, vectorLength } from '../quantum/simulator';
import { useI18n } from '../i18n';

export const BlochSphere = lazy(() => import('./BlochSphere')); // brings three.js

// Without WebGL the text below each sphere still tells the state.
export class WebGLBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function BlochPanel({ state }) {
  const { t, number } = useI18n();
  const [azimuth, setAzimuth] = useState(0.5);

  return (
    <section className="panel min-w-0 xl:order-1">
      <h2 className="text-lg font-semibold">{t.bloch.title}</h2>
      <p className="text-muted">{t.bloch.intro}</p>
      <div className={`mt-3 grid gap-3 ${state.n === 1 ? 'grid-cols-1' : 'grid-cols-2'} xl:grid-cols-1`}>
        {Array.from({ length: state.n }, (_, q) => {
          const vector = blochVector(state, q);
          const length = vectorLength(vector);
          let text = t.bloch.own(q);
          if (length < 0.01) text = t.bloch.entangledFully(q);
          else if (length < 0.995) text = t.bloch.entangled(q, number(length));
          return (
            <figure key={q} className="min-w-0">
              <div className="h-44" aria-hidden="true">
                <WebGLBoundary>
                  <Suspense fallback={null}>
                    <BlochSphere vector={vector} azimuth={azimuth} onTurn={(delta) => setAzimuth((a) => a + delta)} />
                  </Suspense>
                </WebGLBoundary>
              </div>
              <figcaption className="mt-1 text-center text-sm">
                {text}
                <span className="sr-only"> x {number(vector.x)}, y {number(vector.y)}, z {number(vector.z)}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
