export type Vec2 = [number, number];
export type Winner = "player" | "cpu";
export type Keys = {
  left: boolean;
  right: boolean;
  jump: boolean;
  attack: boolean;
};
export type HorizontalIntent = -1 | 0 | 1;
