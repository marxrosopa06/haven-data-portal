"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ShaderBanner() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new THREE.Vector2(container.offsetWidth, container.offsetHeight) },
      },
      vertexShader: `
        void main() {
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float iTime;
        uniform vec2 iResolution;

        #define NUM_OCTAVES 3

        float rand(vec2 n) {
          return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 ip = floor(p);
          vec2 u = fract(p);
          u = u*u*(3.0-2.0*u);
          float res = mix(
            mix(rand(ip), rand(ip + vec2(1.0, 0.0)), u.x),
            mix(rand(ip + vec2(0.0, 1.0)), rand(ip + vec2(1.0, 1.0)), u.x), u.y);
          return res * res;
        }

        float fbm(vec2 x) {
          float v = 0.0;
          float a = 0.3;
          vec2 shift = vec2(100);
          mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
          for (int i = 0; i < NUM_OCTAVES; ++i) {
            v += a * noise(x);
            x = rot * x * 2.0 + shift;
            a *= 0.4;
          }
          return v;
        }

        void main() {
          vec2 uv = gl_FragCoord.xy / iResolution.xy;
          // Use a square-ish coordinate space regardless of aspect ratio
          // This makes the effect fill the entire rectangle uniformly
          vec2 p = vec2(uv.x * 8.0 - 4.0, (uv.y - 0.5) * 2.0);
          p += vec2(sin(iTime * 1.2) * 0.02, cos(iTime * 2.1) * 0.02);

          vec4 o = vec4(0.0);
          float f = 2.0 + fbm(p + vec2(iTime * 3.0, 0.0)) * 0.5;

          for (float i = 0.0; i < 30.0; i++) {
            vec2 v = p + cos(i * i + iTime * 0.03 + i * vec2(11.0, 7.0)) * 2.5
              + vec2(sin(iTime * 2.0 + i) * 0.01, cos(iTime * 2.5 - i) * 0.01);

            float tailNoise = fbm(v + vec2(iTime * 0.4, i)) * 0.2 * (1.0 - (i / 30.0));

            // Brand colors
            float phase = i * 0.15 + iTime * 0.3;
            vec4 col = vec4(
              0.0 + 0.15 * sin(phase * 0.8) + 0.1 * sin(i * 0.5 + iTime * 0.2),
              0.15 + 0.4 * cos(phase * 0.6) + 0.2 * sin(i * 0.3),
              0.85 + 0.15 * sin(phase * 0.4),
              1.0
            );

            // Teal boost
            float tealMix = 0.3 + 0.2 * sin(i * 0.4 + iTime * 0.5);
            col.g += tealMix * 0.4;
            col.b -= tealMix * 0.1;

            // Purple accent
            float purpleMix = smoothstep(0.6, 1.0, sin(i * 0.7 + iTime * 0.2)) * 0.25;
            col.r += purpleMix * 0.5;
            col.g += purpleMix * 0.15;

            // Coral accent
            float coralMix = smoothstep(0.85, 1.0, sin(i * 1.1 + iTime * 0.15)) * 0.12;
            col.r += coralMix * 0.8;
            col.g -= coralMix * 0.3;
            col.b -= coralMix * 0.4;

            // Use abs(v) to create symmetric falloff that spreads everywhere
            float dist = length(v * vec2(0.3, 1.0));
            vec4 contribution = col * exp(sin(i * i + iTime * 0.6)) / max(dist, 0.5);

            float thin = smoothstep(0.0, 1.0, i / 30.0) * 0.5;
            o += contribution * (1.0 + tailNoise * 0.6) * thin;
          }

          o = tanh(pow(o / 80.0, vec4(1.5)));
          gl_FragColor = o * 1.8;
        }
      `,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let frameId: number;
    const animate = () => {
      material.uniforms.iTime.value += 0.016;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.offsetWidth;
      const h = container.offsetHeight;
      renderer.setSize(w, h);
      material.uniforms.iResolution.value.set(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="dp-shader-banner" />;
}
