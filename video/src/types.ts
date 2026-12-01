export type TimelineScene =
  | { type: "intro"; id: string; text: string; from: number; dur: number }
  | { type: "outro"; id: string; text: string; from: number; dur: number }
  | { type: "section"; role: string; index: number; id: string; text: string; from: number; dur: number }
  | {
      type: "clip";
      role: string;
      id: string;
      text: string;
      clip: string;
      srcStart: number;
      srcEnd: number;
      rate: number;
      line: number;
      lines: number;
      from: number;
      dur: number;
    };

export type Timeline = { fps: number; total: number; scenes: TimelineScene[] };
