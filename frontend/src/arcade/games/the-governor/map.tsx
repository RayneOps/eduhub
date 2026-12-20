"use client";
import { useState } from "react";
import { city, signed, type City } from "./engine";
import c from "../../ui/style.module.css";
const labels = [
  "Education",
  "Healthcare",
  "Infrastructure",
  "Food security",
  "Employment",
  "Environmental health",
  "Public satisfaction",
  "Revenue",
  "Debt",
  "Emergency reserves",
];
const sites = [
  "School",
  "Hospital",
  "Roads",
  "Farms",
  "Market",
  "Forest",
  "Homes",
  "Town hall",
];
const tips = [
  "20 credits bring two job points in two years.",
  "Care improves satisfaction.",
  "At 60, roads add one job point each year.",
  "Food security affects public satisfaction.",
  "More jobs grow revenue.",
  "Protect forests when industry expands.",
  "Health, jobs and food influence public mood.",
  "Debt reduces next year’s revenue.",
];
export function Dashboard({
  town,
  planning,
}: {
  town: City;
  planning: boolean;
}) {
  const [index, inspect] = useState(7);
  const last = town.history[town.history.length - 2] ?? city();
  const values = [...town.values, town.revenue, town.debt, town.reserve],
    prior = [...last.values, last.revenue, last.debt, last.reserve];
  return (
    <>
      {planning && (
        <>
          <div className={c.map}>
            <svg viewBox="0 0 480 290" aria-hidden="true">
              <rect
                width="480"
                height="290"
                fill={values[5] >= 55 ? "#b9b9b9" : "#c2c2c2"}
              />
              <path
                d="M0 64L80 2l68 35L235 0l130 52 65-42 50 42"
                fill="#909090"
              />
              <path
                d="M310 -10Q410 52 324 148T340 300"
                fill="none"
                stroke="var(--rayne-accent)"
                strokeWidth="33"
              />
              <g
                fill="none"
                stroke={values[2] >= 55 ? "#515151" : "#8f8f8f"}
                strokeWidth={values[2] >= 55 ? 21 : 13}
              >
                <path d="M0 144H480M120 0l90 290M390 0l32 290" />
              </g>
              <path
                d="M0 144H480"
                stroke="#f1f1f1"
                strokeDasharray="12 8"
                strokeWidth="3"
              />
              {sites.map((site, i) => {
                const x = [55, 238, 167, 244, 395, 409, 72, 187][i],
                  y = [62, 61, 132, 215, 65, 215, 218, 206][i];
                return (
                  <g
                    key={site}
                    transform={"translate(" + x + " " + y + ")"}
                    stroke="#333333"
                    strokeWidth="2"
                  >
                    {i === 2 ? null : i === 3 ? (
                      Array.from({ length: 6 }, (_, j) => (
                        <path
                          key={j}
                          d={"M" + (j * 10 - 20) + " -27l-14 40"}
                          stroke={values[3] > 50 ? "#6b6b6b" : "#7b7b7b"}
                          strokeWidth="8"
                        />
                      ))
                    ) : i === 5 ? (
                      Array.from(
                        { length: Math.max(1, Math.floor(values[5] / 12)) },
                        (_, j) => (
                          <circle
                            key={j}
                            cx={(j % 3) * 21 - 20}
                            cy={-Math.floor(j / 3) * 18}
                            r="15"
                            fill="#666666"
                          />
                        ),
                      )
                    ) : (
                      <>
                        <rect
                          x="-32"
                          y="-25"
                          width="64"
                          height="42"
                          fill="#f2f2f2"
                        />
                        {values[i] >= 55 && (
                          <rect
                            x="-30"
                            y="-43"
                            width="60"
                            height="18"
                            fill="#f2f2f2"
                          />
                        )}
                        <path
                          transform={values[i] >= 55 ? "translate(0 -18)" : ""}
                          d="M-39 -25L0 -47 39 -25Z"
                          fill={i === 1 ? "#fff" : "#9c9c9c"}
                        />
                        <path
                          d="M-24 -9h12v10h-12zM12 -9h12v10h-12zM-6 16V-5H6v21"
                          fill="#9f9f9f"
                        />
                        {i === 1 && (
                          <path
                            d="M0 -43v16m-8-8h16"
                            stroke="#737373"
                            strokeWidth="5"
                          />
                        )}
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
            {sites.map((site, i) => (
              <button
                type="button"
                key={site}
                style={{
                  left: [13, 50, 56, 54, 84, 85, 13, 31][i] + "%",
                  top: [28, 28, 51, 86, 28, 86, 86, 64][i] + "%",
                }}
                aria-pressed={i === index}
                onClick={() => inspect(i)}
              >
                {site}
              </button>
            ))}
          </div>
          <p role="status">
            {sites[index]} · {tips[index]}
          </p>
        </>
      )}
      <details open={planning}>
        <summary>Regional indicators · previous → current</summary>
        <div className={c.stats}>
          {labels.map((label, i) => (
            <div key={label}>
              <strong>{label}</strong>
              <br />
              {prior[i] ?? "–"} → <b>{values[i]}</b> (
              {signed(values[i] - (prior[i] ?? values[i]))})
              <meter
                min={0}
                max={i === 7 ? 135 : i === 8 ? 60 : Math.max(100, values[i])}
                value={values[i]}
                aria-label={label}
              />
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
