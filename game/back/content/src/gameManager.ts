import { alive, GameSession, Lobby } from "./types";
import { lobbyManager } from "./lobbyManager";
import { getpieces, getbag } from "./pieces";

class GameManager {
    randomIntFromInterval(min: number, max: number) {
        if (min < 0)
            min = 0;
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    randomIntFromNoZero(min: number, max: number) {
        if (min < 5)
            min = 5;
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    checkarray(arr: number[], val: number) {
        for (let x of arr)
            if (x != val)
                return (false);
        return (true);
    }

    setup(clobby: Lobby) {
        let i : number = 0;

        const game: GameSession = {
            id: clobby.id,
            alive: [],
            dead: [],
            status: "in-game",
            rules: clobby.rules,
            speed: 2000,
            pieces: getpieces(),
        };

        for (const player of clobby.players)
        {
            const toset: alive = {
                player: player,
                x: 3,
                y: 0,
                grid: Array.from({length: 22}, () => { return (Array(10).fill(0))}),
                debt: 0,
                time: 0,
                floor: false,
                bag: getbag(),
                rotation: 0,
            }

            if (this.checkarray(toset.bag[0][0][0], 0))
                toset.y --;

            game.alive.push(toset);
            i ++;
        }

        return (game);
    }


    getplayer(user: string, game: GameSession) {
        for (const player of game.alive)
            if (player.player === user)
                return (game.alive.indexOf(player));
        return (-1);
    }

    killplayer(index: number, game: GameSession) {
        if (index == -1)
            return ;
        game.dead.push(game.alive[index].player);
        game.alive.splice(index, 1);

        return (-1);
    }

    isvalidposition(who: alive, mapx: number, mapy: number)
    {
        for (let y = 0; y < 4; y ++)
        {
            for (let x = 0; x < 4; x ++)
            {
                if (who.bag[0][who.rotation][y][x] > 0)
                {
                    if (mapx + x > 9 || mapx + x < 0 || mapy + y > 21)
                        return (false);
                    if (mapy + y < 0)
                        continue ;
                    if (who.grid[y + mapy][x + mapx] > 0)
                        return (false);
                }
            }
        }
        return (true);
    }

    leftpiece(who: alive,game: GameSession)
    {
        if (this.isvalidposition(who, who.x - 1, who.y))
            who.x --;
    }

    rightpiece(who: alive, game: GameSession)
    {
        if (this.isvalidposition(who, who.x + 1, who.y))
            who.x ++;
    }

    dleftpiece(who: alive,game: GameSession)
    {
        who.x --;
        this.leftpiece(who, game)
    }

    drightpiece(who: alive, game: GameSession)
    {
        who.x ++;
        this.rightpiece(who, game)
    }

    rotateright(who: alive, game: GameSession)
    {
        if (who.rotation < 3)
            who.rotation ++;
        else
            who.rotation = 0;

        if (this.isvalidposition(who, who.x, who.y))
            return ;
        else if (this.isvalidposition(who, who.x, who.y + 1))
            return (this.downpiece(who, game));

        while (!this.isvalidposition(who, who.x, who.y) && who.y > -2)
        {
            if (this.isvalidposition(who, who.x, who.y))
                return ;
            else if (this.isvalidposition(who, who.x + 1, who.y))
                return (this.rightpiece(who, game));
            else if (this.isvalidposition(who, who.x - 1, who.y))
                return (this.leftpiece(who, game));
            else if (this.isvalidposition(who, who.x + 2, who.y))
                return (this.drightpiece(who, game));
            else if (this.isvalidposition(who, who.x - 2, who.y))
                return (this.dleftpiece(who, game));
            who.y --;
        }
    }

    paydebt(player: alive, game: GameSession)
    {
        while (player.debt < 0)
        {
            if (!this.checkarray(player.bag[0][0][0], 0))
            {
                this.killplayer(game.alive.indexOf(player), game);
                return ;
            }
            player.debt ++;
            player.grid.splice(0, 1);
            player.grid.push(Array(10).fill(8))
            player.grid[21][this.randomIntFromInterval(0,9)] = 0;
        }
    }

    rotateleft(who: alive, game: GameSession)
    {
        if (who.rotation > 0)
            who.rotation --;
        else
            who.rotation = 3;

        if (this.isvalidposition(who, who.x, who.y))
            return ;
        else if (this.isvalidposition(who, who.x, who.y + 1))
            return (this.downpiece(who, game));

        while (!this.isvalidposition(who, who.x, who.y) && who.y > -2)
        {
            if (this.isvalidposition(who, who.x, who.y))
                return ;
            else if (this.isvalidposition(who, who.x + 1, who.y))
                return (this.rightpiece(who, game));
            else if (this.isvalidposition(who, who.x - 1, who.y))
                return (this.leftpiece(who, game));
            who.y --;
        }
    }

    placepiece(player: alive, game: GameSession)
    {
        let arr : number[] = [];

        if (!this.isvalidposition(player, player.x, player.y))
            return (false);
        for (let y = 0; y < 4; y ++)
        {
            for (let x = 0; x < 4; x ++)
            {
                if (player.bag[0][player.rotation][y][x] > 0)
                {
                    if (y + player.y < 0)
                        return (false);
                    player.grid[y + player.y][x + player.x] = player.bag[0][player.rotation][y][x];
                    if (arr.indexOf(player.y + y) < 0 && player.grid[player.y + y].indexOf(0) < 0)
                        arr.push(player.y + y);
                }
            }
        }

        if (arr.length < 1 && player.debt < 0)
            this.paydebt(player, game);

        for (let n of arr)
        {
            if (player.grid[n].indexOf(0) < 0)
            {
                if (player.debt < -1)
                    player.debt ++;
                else
                {
                    for (let who of game.alive)
                        if (who != player)
                            who.debt --;
                }
            }
            player.grid.splice(n, 1);
            player.grid.unshift(Array(10).fill(0));
        }

        player.bag.splice(0, 1);
        if (player.bag.length <= 0)
            player.bag = getbag();

        player.floor = false;
        player.y = 0;
        player.x = 3;
        player.time = 0;
        if (this.checkarray(player.bag[0][player.rotation][0], 0))
            player.y --;

        return (true);
    }

    fulldownpiece(player: alive, game: GameSession)
    {
        let flag = false;

        while (flag == false)
        {
            for (let y = 0; y < 4; y ++)
            {
                for (let x = 0; x < 4; x ++)
                {
                    if (player.bag[0][player.rotation][y][x] > 0)
                    {
                        if (y + 1 + player.y > -1 && (y + player.y + 1 > 21 || player.grid[y + 1 + player.y][x + player.x] > 0))
                        {
                            flag = gameManager.placepiece(player, game);
                            if (flag == false)
                                return (true);
                        }
                    }
                }
            }
            if (flag == false)
                player.y ++;
        }
        return (false);
    }

    downpiece(player: alive, game: GameSession)
    {
        let flag = false;
        if (player.floor == true)
        {
            gameManager.fulldownpiece(player, game);
            return ;
        }
        for (let y = 0; y < 4; y ++)
        {
            for (let x = 0; x < 4; x ++)
            {
                if (player.bag[0][player.rotation][y][x] > 0)
                {
                    if (y + 1 + player.y > -1 && (y + player.y + 1 > 21 || player.grid[y + 1 + player.y][x + player.x] > 0))
                    {
                        flag = gameManager.placepiece(player, game);
                        if (flag == false)
                            return (true);
                    }
                }
            }
        }

        if (flag == false)
            player.y ++;

        return (false);
    }

    playframe(game: GameSession)
    {

    }
}

export const gameManager = new GameManager();
