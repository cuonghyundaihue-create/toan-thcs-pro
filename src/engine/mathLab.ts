export interface Pt {
  x: number;
  y: number;
}

export function fmt(n: number, digits = 2): string {
  if (Object.is(n, -0) || Math.abs(n) < 1e-12) {
    n = 0;
  }
  const fixed = Number(n.toFixed(digits));
  if (Object.is(fixed, -0) || Math.abs(fixed) < 1e-12) {
    return "0";
  }
  const parts = fixed.toString().split(".");
  const intPart = parts[0];
  const decPart = parts[1] ? "," + parts[1] : "";
  return intPart + decPart;
}

export function distance(a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function angleAt(a: Pt, vertex: Pt, b: Pt): number {
  const v1x = a.x - vertex.x;
  const v1y = a.y - vertex.y;
  const v2x = b.x - vertex.x;
  const v2y = b.y - vertex.y;

  const dot = v1x * v2x + v1y * v2y;
  const len1 = Math.sqrt(v1x * v1x + v1y * v1y);
  const len2 = Math.sqrt(v2x * v2x + v2y * v2y);

  if (len1 === 0 || len2 === 0) return 0;

  let cosVal = dot / (len1 * len2);
  cosVal = Math.max(-1, Math.min(1, cosVal));
  const rad = Math.acos(cosVal);
  const deg = (rad * 180) / Math.PI;
  return Math.max(0, Math.min(180, deg));
}

export function triangleInfo(A: Pt, B: Pt, C: Pt) {
  const ab = distance(A, B);
  const bc = distance(B, C);
  const ca = distance(C, A);

  const cross = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
  const area = 0.5 * Math.abs(cross);
  const valid = area > 1e-6;

  const centroid: Pt = {
    x: (A.x + B.x + C.x) / 3,
    y: (A.y + B.y + C.y) / 3,
  };
  const perimeter = ab + bc + ca;

  if (!valid) {
    return {
      ab,
      bc,
      ca,
      angleA: 0,
      angleB: 0,
      angleC: 0,
      perimeter,
      area,
      valid: false,
      centroid,
      classification: "Ba điểm thẳng hàng",
    };
  }

  const angleA = angleAt(B, A, C);
  const angleB = angleAt(A, B, C);
  const angleC = angleAt(A, C, B);

  const sides = [ab, bc, ca].sort((s1, s2) => s1 - s2);
  const s1 = sides[0];
  const s2 = sides[1];
  const s3 = sides[2];

  const isEquilateral = Math.abs(s1 - s3) < 1e-4;
  const isIsosceles = Math.abs(s1 - s2) < 1e-4 || Math.abs(s2 - s3) < 1e-4;
  const hasRightAngle =
    Math.abs(angleA - 90) < 0.1 ||
    Math.abs(angleB - 90) < 0.1 ||
    Math.abs(angleC - 90) < 0.1;

  let classification = "Tam giác thường";
  if (isEquilateral) {
    classification = "Tam giác đều";
  } else if (hasRightAngle && isIsosceles) {
    classification = "Tam giác vuông cân";
  } else if (hasRightAngle) {
    classification = "Tam giác vuông";
  } else if (isIsosceles) {
    classification = "Tam giác cân";
  }

  return {
    ab,
    bc,
    ca,
    angleA,
    angleB,
    angleC,
    perimeter,
    area,
    valid: true,
    centroid,
    classification,
  };
}

export function pythagoras(a: number, b: number) {
  const bc = Math.sqrt(a * a + b * b);
  const bh = (a * a) / bc;
  const ch = (b * b) / bc;
  const ah = (a * b) / bc;

  const sinB = b / bc;
  const cosB = a / bc;
  const tanB = b / a;

  const angleB = (Math.asin(sinB) * 180) / Math.PI;
  const angleC = 90 - angleB;

  return {
    ab: a,
    ac: b,
    bc,
    bh,
    ch,
    ah,
    angleB,
    angleC,
    sinB,
    cosB,
    tanB,
  };
}

export function circleInfo(radius: number, centralDeg: number, dist: number) {
  const circumference = 2 * Math.PI * radius;
  const area = Math.PI * radius * radius;
  const arcLength = (Math.PI * radius * centralDeg) / 180;
  const sectorArea = (Math.PI * radius * radius * centralDeg) / 360;
  const rad = (centralDeg * Math.PI) / 180;
  const chordLength = 2 * radius * Math.sin(rad / 2);

  let position: "secant" | "tangent" | "none" = "none";
  if (Math.abs(dist - radius) < 1e-6) {
    position = "tangent";
  } else if (dist < radius) {
    position = "secant";
  } else {
    position = "none";
  }

  let tangentLength: number | null = null;
  if (Math.abs(dist - radius) < 1e-6) {
    tangentLength = 0;
  } else if (dist > radius) {
    tangentLength = Math.sqrt(dist * dist - radius * radius);
  } else {
    tangentLength = null;
  }

  return {
    circumference,
    area,
    arcLength,
    sectorArea,
    chordLength,
    tangentLength,
    position,
  };
}

export function rectangleInfo(length: number, width: number) {
  const perimeter = 2 * (length + width);
  const area = length * width;
  const isSquare = Math.abs(length - width) < 1e-6;
  return { perimeter, area, isSquare };
}

export function linearExpr(a: number, b: number, variable = "x"): string {
  const fmtNum = (n: number) => {
    const s = n.toString().replace(".", "{,}");
    return s;
  };

  let termA = "";
  if (Math.abs(a) > 1e-12) {
    if (Math.abs(a - 1) < 1e-12) {
      termA = variable;
    } else if (Math.abs(a + 1) < 1e-12) {
      termA = "-" + variable;
    } else {
      termA = fmtNum(a) + variable;
    }
  }

  let termB = "";
  if (Math.abs(b) > 1e-12) {
    termB = fmtNum(Math.abs(b));
  }

  if (!termA && !termB) return "0";
  if (!termA) {
    return b < 0 ? "-" + termB : termB;
  }
  if (!termB) {
    return termA;
  }

  const sign = b < 0 ? "-" : "+";
  return `${termA} ${sign} ${termB}`;
}

export function intersectLines(a1: number, b1: number, a2: number, b2: number): { kind: "one"; x: number; y: number } | { kind: "parallel" } | { kind: "coincident" } {
  if (Math.abs(a1 - a2) < 1e-12) {
    if (Math.abs(b1 - b2) < 1e-12) {
      return { kind: "coincident" };
    }
    return { kind: "parallel" };
  }
  const x = (b2 - b1) / (a1 - a2);
  const y = a1 * x + b1;
  return { kind: "one", x, y };
}

export function intersectParabolaLine(a: number, m: number, n: number): { delta: number; points: Pt[] } {
  // a*x^2 - m*x - n = 0
  const A = a;
  const B = -m;
  const C = -n;

  const delta = B * B - 4 * A * C;
  const points: Pt[] = [];

  if (Math.abs(delta) < 1e-12) {
    const x = -B / (2 * A);
    const y = m * x + n;
    points.push({ x, y });
  } else if (delta > 0) {
    const sqrtDelta = Math.sqrt(delta);
    const x1 = (-B - sqrtDelta) / (2 * A);
    const x2 = (-B + sqrtDelta) / (2 * A);
    const y1 = m * x1 + n;
    const y2 = m * x2 + n;
    if (x1 <= x2) {
      points.push({ x: x1, y: y1 }, { x: x2, y: y2 });
    } else {
      points.push({ x: x2, y: y2 }, { x: x1, y: y1 });
    }
  }

  return { delta, points };
}
