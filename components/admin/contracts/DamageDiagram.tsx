"use client";

import { useRef } from "react";

import { Button } from "@/components/admin/ui";

export type DamagePoint = { x: number; y: number };

const MAX_DAMAGES = 40;
// The markers must stay on the drawn body, not in the viewBox margins.
const BODY = { x0: 22 / 280, x1: 258 / 280, y0: 6 / 130, y1: 124 / 130 };

/**
 * Click-to-mark vehicle body diagram shared by the contract creation form and
 * the detail-page editor. Click the body to add a marker, click a marker to
 * remove it.
 */
export default function DamageDiagram({
  label,
  countLabel,
  clearLabel,
  damages,
  onChange,
}: {
  label: string;
  countLabel: string;
  clearLabel: string;
  damages: DamagePoint[];
  onChange: (points: DamagePoint[]) => void;
}) {
  const diagramRef = useRef<SVGSVGElement>(null);

  const addDamage = (event: React.MouseEvent<SVGSVGElement>) => {
    const svg = diagramRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const ratioX = (x - BODY.x0) / (BODY.x1 - BODY.x0);
    const ratioY = (y - BODY.y0) / (BODY.y1 - BODY.y0);
    if (ratioX < 0 || ratioX > 1 || ratioY < 0 || ratioY > 1) return;
    if (damages.length >= MAX_DAMAGES) return;
    onChange([
      ...damages,
      { x: Math.round(ratioX * 1000) / 1000, y: Math.round(ratioY * 1000) / 1000 },
    ]);
  };

  const removeDamage = (index: number) => {
    onChange(damages.filter((_, position) => position !== index));
  };

  return (
    <div>
      <svg
        ref={diagramRef}
        viewBox="0 0 280 130"
        onClick={addDamage}
        role="img"
        aria-label={label}
        className="w-full cursor-crosshair rounded-lg border border-admin-line bg-admin-surface"
      >
        <rect x={22} y={6} width={236} height={118} rx={14} fill="none" stroke="currentColor" strokeWidth={1.4} className="text-admin-ink" />
        <path d="M34 18 Q140 11 246 18" fill="none" stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
        <path d="M34 112 Q140 119 246 112" fill="none" stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
        <line x1={34} y1={59} x2={246} y2={59} stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
        {damages.map((point, index) => {
          const cx = 22 + point.x * 236;
          const cy = 6 + point.y * 118;
          return (
            <g
              key={`${point.x}-${point.y}-${index}`}
              onClick={(event) => {
                event.stopPropagation();
                removeDamage(index);
              }}
              className="cursor-pointer"
            >
              <circle cx={cx} cy={cy} r={5} fill="none" stroke="currentColor" strokeWidth={1.4} className="text-admin-danger-ink" />
              <path d={`M${cx - 2.4} ${cy - 2.4} L${cx + 2.4} ${cy + 2.4} M${cx + 2.4} ${cy - 2.4} L${cx - 2.4} ${cy + 2.4}`} stroke="currentColor" strokeWidth={1.4} className="text-admin-danger-ink" />
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[11px] text-admin-muted-2">{countLabel}</span>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={damages.length === 0}
          onClick={() => onChange([])}
        >
          {clearLabel}
        </Button>
      </div>
    </div>
  );
}
