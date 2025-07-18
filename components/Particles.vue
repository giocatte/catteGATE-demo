<template>
  <div>
    <NuxtParticles id="tsparticles" :options="options" />
  </div>
</template>

<script setup lang="ts">
import { tsParticles } from '@tsparticles/engine'
import { loadFull } from 'tsparticles'
import type { RecursivePartial, ParticlesOptions } from '@tsparticles/engine'

if (import.meta.client) {
  await loadFull(tsParticles)
}

const options: RecursivePartial<ParticlesOptions> = {
  fullScreen: {
    enable: true,
    zIndex: -1
  },
  particles: {
    color: { value: "#fff" },
    links: {
      color: "#fff",
      enable: true,
      distance: 150,
      opacity: 0.4,
      width: 1
    },
    move: {
      enable: true,
      speed: 3.5,
      direction: "none" as const,
      outModes: "out"
    },
    number: { value: 150 },
    opacity: { value: 0.5 },
    size: { value: { min: 1, max: 5 } },
    shape: { type: "circle" }
  },
  interactivity: {
    events: {
      onHover: {
        enable: true,
        mode: "grab"
      },
      onClick: {
        enable: true,
        mode: "push"
      },
      resize: {
        enable: true,
        delay: 0,
      }
    },
    modes: {
      grab: {
        distance: 175,
        links: {
          opacity: 1
        }
      },
      push: {
        quantity: 4
      },
      repulse: {
        distance: 100,
        duration: 0.4
      }
    }
  },
  detectRetina: true
}
</script>
