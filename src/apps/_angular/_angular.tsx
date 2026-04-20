"use client";

import { useEffect, useState } from "react";

let angularLoaded = false;

export default function AngularPaint() {
  const [loaded, setLoaded] = useState(angularLoaded);

  useEffect(() => {
    if (angularLoaded) return; // 🔥 só retorna, sem setState

    fetch("/angular/manifest.json")
      .then((res) => res.json())
      .then(({ js, css }) => {
        if (
          css &&
          !document.querySelector(
            `link[href="/angular/${css}"]`,
          )
        ) {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = `/angular/${css}`;
          document.head.appendChild(link);
        }

        if (
          js &&
          !document.querySelector(
            `script[src="/angular/${js}"]`,
          )
        ) {
          const script = document.createElement("script");
          script.src = `/angular/${js}`;
          script.onload = () => {
            angularLoaded = true;
            setLoaded(true);
          };
          document.body.appendChild(script);
        } else {
          angularLoaded = true;
          setLoaded(true);
        }
      });
  }, []);

  if (!loaded) return <div>Carregando Angular...</div>;

  return <paint-app />;
}
