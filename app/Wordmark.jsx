// "GARVIT" traced from the team's shield logo: cut caps, orange cap on the A, green ticks on the V.
export default function Wordmark() {
  return (
    <svg className="wordmark" viewBox="40 28 2600 414" role="img" aria-label="Team GarVIT">
      <g fill="currentColor">
        {/* G */}
        <path d="M105 122C130 75 190 38 262 36H512Q524 36 521 48L508 128H108Q100 128 105 122Z" />
        <path d="M55 188H148L150 196C140 215 135 240 138 255C145 310 180 340 225 340H390L397 278H250Q244 278 246 270L258 188H492Q500 188 498 196L468 432H215C110 432 45 370 45 270C45 240 48 210 55 188Z" />
        {/* A */}
        <path d="M552 188H640L634 238H896L902 188H990L960 432H872L884 328H622L606 432H518Z" />
        {/* R */}
        <path d="M1060 33H1425C1470 50 1498 90 1498 125L1490 132H1050Z" />
        <path d="M1043 188H1478L1480 196C1455 245 1420 278 1350 280H1335L1455 425L1448 432H1350L1210 278H1123L1100 432H1012Z" />
        <g transform="translate(1360 0)">
          {/* V, I, T */}
          <path d="M178 188H265L262 235C275 290 340 325 380 340C450 320 525 270 530 235L532 188H622L620 225C605 350 470 420 368 437C290 420 175 340 172 235Z" />
          <path d="M697 36H783L775 128H685Z" />
          <path d="M673 188H765L730 432H642Z" />
          <path d="M833 36H1275L1265 128H823Z" />
          <path d="M990 188H1080L1048 432H958Z" />
        </g>
      </g>
      <path fill="#f57c1f" d="M592 122C595 95 650 50 720 33H862C920 45 965 90 975 118Q976 132 964 132H598Q590 132 592 122Z" />
      <g transform="translate(1360 0)" fill="#4fd01a">
        <path d="M193 33H297L285 132H185Z" />
        <path d="M548 33H650L640 132H540Z" />
      </g>
    </svg>
  );
}
