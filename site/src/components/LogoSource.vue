<!-- Drawn once: the mark, a coin that is also the month's donut, and the coin of the page. -->
<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <radialGradient id="tg" cx=".32" cy=".2" r=".95">
        <stop class="t-hi" />
        <stop class="t-mid" offset=".45" />
        <stop class="t-lo" offset="1" />
      </radialGradient>
      <g id="mark">
        <path
          d="M33 8H67C85 8 94 17 94 35V69C94 87 85 96 67 96H33C15 96 6 87 6 69V35C6 17 15 8 33 8z"
          fill="url(#tg)"
        />
        <path
          class="t-sheen"
          d="M12 66C13 84 20 91.5 37 91.5H63C80 91.5 87 84 88 66C84 79 77 84.5 62 84.5H38C23 84.5 16 79 12 66z"
        />
        <circle
          class="t-ring"
          cx="49"
          cy="56"
          r="19"
          pathLength="100"
          stroke-dasharray="80 20"
          stroke-dashoffset="-20"
          transform="rotate(-90 49 56)"
        />
        <circle
          class="t-slice"
          cx="52.6"
          cy="51"
          r="19"
          pathLength="100"
          stroke-dasharray="20 80"
          transform="rotate(-90 52.6 51)"
        />
        <path
          d="M13.5 45V37C13.5 23 20 15.5 35 15"
          fill="none"
          stroke="#fff"
          stroke-width="4.5"
          stroke-linecap="round"
          opacity=".82"
        />
      </g>
      <symbol id="coin" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          fill-rule="evenodd"
          d="M12 .5a11.5 11.5 0 1 0 0 23 11.5 11.5 0 0 0 0-23zm0 7.8a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4z"
        />
        <circle
          cx="12"
          cy="12"
          r="8.7"
          fill="none"
          stroke="#fff"
          stroke-opacity=".5"
          stroke-width="1.1"
        />
      </symbol>
      <symbol id="coin-big" viewBox="0 0 48 48">
        <path
          fill="currentColor"
          fill-rule="evenodd"
          d="M24 1a23 23 0 1 0 0 46 23 23 0 0 0 0-46zm0 16a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"
        />
        <circle
          cx="24"
          cy="24"
          r="19.4"
          fill="none"
          stroke="#fff"
          stroke-opacity=".6"
          stroke-width="1.6"
        />
        <circle
          cx="24"
          cy="24"
          r="9.6"
          fill="none"
          stroke="#fff"
          stroke-opacity=".6"
          stroke-width="1.6"
        />
        <!-- Four ears of rice, so that the rolling shows. -->
        <path
          d="M24 7v5M24 36v5M7 24h5M36 24h5"
          stroke="#fff"
          stroke-width="3"
          stroke-linecap="round"
          stroke-opacity=".85"
        />
      </symbol>
    </defs>
  </svg>
</template>
