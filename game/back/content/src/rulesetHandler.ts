import { Lobby, Lobbys, LobbyAction, WsAction, Errors, GameSession, GameAction, GameResults, Ruleset, RulesState, changeErrors } from "./types";
import { WebSocketServer, WebSocket } from "ws";
import { gameManager } from "./gameManager";
import { stat } from "fs";
import { isNumberObject } from "util/types";

class RulesetHandler {

    defaultruleset() {
        const toset: Ruleset = {
        }

        return (toset);
    }

    newrules(lob: Lobby, rules: Ruleset) {
        const toset: Ruleset = this.defaultruleset();

        const status: RulesState = {
        }
    }
}

export const rulesetHandler = new RulesetHandler();
