export interface Lobby {
  id: string;
  hostId: string;
  players: string[];
  spectators: string[];
  status: "waiting" | "in-game";
  rules: Ruleset;
}

export interface Lobbys {
  all: Lobby[];
}

export interface Pieces {
  player: string;
  x: number;
  y: number;
  grid: number[][];
  debt: number;
  maxtime: number;
}

export interface alive {
  player: string;
  x: number;
  y: number;
  grid: number[][];
  debt: number;
  time: number;
  floor: boolean;
  bag: number[][][][];
  rotation: number;
}

export interface Ruleset {

}

export interface RulesState {
}

export interface GameSession {
  id: string;
  alive: alive[];
  dead: string[];
  status: "in-game" | "finished";
  rules: Ruleset;
  speed: number;
  pieces: number[][][][];
}

export interface GameResults {
  first: string;
  second: string;
  third: string;
  fourth: string;
}

export enum LobbyAction {
  JOIN = "JOIN",
  SPECTATOR = "SPECTATOR",
  LEAVE = "LEAVE",
  HOST = "HOST",
  SWITCHTOPLAYER = "SWITCHTOPLAYER",
  SWITCHTOSPECTATOR = "SWITCHTOSPECTATOR",
  LEAVESPECTATOR = "LEAVESPECTATOR",
  STARTGAME = "STARTGAME",
  UPDATERULESET = "UPDATERULESET",
}

export enum GameAction {
  START = "START",
  END = "END",
  STATE = "STATE",
}

export enum GameResult {
  WIN = "WIN",
  LOSE = "LOSE",
}

export enum GamePlacement {
  FIRST = "FIRST",
  SECOND = "SECOND",
  THIRD = "THIRD",
  FOURTH = "FOURTH",
}

export enum WsAction {
  LOBBYUPDATE = "LOBBYUPDATE",
  GAMESTATE = "GAMESTATE",
  GAMERESULT = "GAMERESULT",
}

export enum Errors {
  NOTHOST = "NOTHOST",
  NOLOBBY = "NOLOBBY",
  NOPLAYERS = "NOTENOUGHPLAYERS",
  INGAME = "INGAME",
}

export enum changeErrors {
  TOOLOW = "TOOLOW",
  SUCCESS= "SUCCESS",
  UNKNOWN = "UNKNOWN",
  TOOHIGH = "TOOHIGH",
  NOCHANGE = "NOCHANGE",
  NOTNUMBER = "NOTNUMBER",
}
