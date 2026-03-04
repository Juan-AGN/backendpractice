import logo from './logo.svg';
import './App.css';
import { useEffect, useRef, useState } from "react";

let address = window.location.host;
let noport = "";

if (address.includes(":"))
	noport = address.split(":")[0];

const wsbase = `ws://${noport}:8888`;
const apiBase = `http://${noport}:8888`;

export const useHeldKey = () => {
	const [heldKey, setHeldKey] = useState(null);

	useEffect(() => {
		const keyDownHandler = (e) => {
		// Only track the first press, ignore OS repeat
		if (e.repeat) return;
		if (["KeyA", "KeyS", "KeyD"].includes(e.code)) {
			setHeldKey(e.code);
		}
		};

		const keyUpHandler = (e) => {
		if (heldKey === e.code) {
			setHeldKey(null);
		}
		};

		window.addEventListener("keydown", keyDownHandler);
		window.addEventListener("keyup", keyUpHandler);

		return () => {
		window.removeEventListener("keydown", keyDownHandler);
		window.removeEventListener("keyup", keyUpHandler);
		};
	}, [heldKey]);

	return heldKey;
};

function Log({ user, setUser }) {
	let content;

	if (!user) {
		content = (
  			<form
    			onSubmit={(e) => {
      			e.preventDefault();
      			setUser(e.target.query.value);
    		}}>
    			<input name="query" placeholder="Enter user" />
    			<button type="submit">Set</button>
  			</form>
	);
	} else {
		content = <p>Current user: <strong>{user}</strong></p>;
	}

	return (content);
}

function Res({ result }) {
	return (<p>{result}</p>);
}

function Roulx({ rules }) {
	return (<p>{rules}</p>);
}

function Lob({ lobby, setLobby }) {
	let content;

	if (!lobby) {
		content = (
  			<form
    			onSubmit={(e) => {
      			e.preventDefault();
      			setLobby(e.target.query.value);
    		}}>
    			<input name="query" placeholder="Enter lobby" />
    			<button type="submit">Set</button>
  			</form>
		);
	} else {
		content = (
			<div>
  				<form
    				onSubmit={(e) => {
      				e.preventDefault();
      				setLobby(e.target.query.value);
    			}}>
    				<input name="query" placeholder="Enter lobby" />
    				<button type="submit">Set</button>
  				</form>
				<div>Current lobby: {lobby}</div>
			</div>
		);
	}

	return (content);
}

function Ruleset({ Crules, setCrules, changeRules }) {
	const handleChange = (e) => {
		const { name, type, value, checked } = e.target;

		setCrules((prev) => ({
		...prev,
		[name]:
			type === "checkbox"
			? checked
			: type === "number"
			? Number(value)
			: value,
		}));
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		changeRules();
	};

	return (
		<form onSubmit={handleSubmit}>

			<button type="submit">Apply Rules</button>
		</form>
	);
}

function Lobby({ response }) {
	if (!response || !response.players)
		return ;
	return (
		<div id="players-box">
        	<div><strong>Name:</strong> {response.id}</div>
        	<div><strong>Host:</strong> {response.hostId}</div>
   			<div>
        	<strong>Players:</strong>
			<div id="players">
        	{response.players.map((p) => <div key={p} className="player">{p}</div>)}
      		</div>
			</div>
   			<div>
        	<strong>Spectators:</strong>
			<div className="spectators">
        	<p>{response.spectators.map((p) => `${p}     `)}</p>
			</div>
      		</div>
        	<div><strong>Status:</strong> {response.status}</div>
		</div>
	);
}


export const useInputEvent = () => {
	const [key, setKey] = useState(null);
	useEffect(() => {
		const keyDownHandler = ({ code }) => setKey(code);
		const keyUpHandler = () => setKey(null);
		global.addEventListener('keydown', keyDownHandler);
		global.addEventListener('keyup', keyUpHandler);
		return () => {
		global.removeEventListener("keydown", keyDownHandler);
		global.removeEventListener("keyup", keyUpHandler)
		}
	}, []);
	return (key);
}

function App() {
	const [lobby, setLobby] = useState("");
	const [game, setGame] = useState("");
	const [clobby, setClobby] = useState("");
	const [user, setUser] = useState("");
	const [sizex, setSizex] = useState("1000");
	const [sizey, setSizey] = useState("1000");
	const [ws, setWs] = useState(null);
	const [notification, setNotification] = useState([]);
	const [response, setResponse] = useState("");
	const [gameState, setGameState] = useState(null);
	const [result, setResults] = useState("");
	const [rules, setRules] = useState("");
	const clobbyRef = useRef(clobby);
	const sizexRef = useRef(sizex);
	const sizeyRef = useRef(sizey);
	const userRef = useRef(user);
	const canvasRef = useRef(null);
	const heldKey = useHeldKey();
	const heldKeyRef = useRef(null);

	useEffect(() => {
		heldKeyRef.current = heldKey;
	}, [heldKey]);

	const [Crules, setCrules] = useState({

	});


	useEffect(() => {
    	if (!gameState) return;
    		drawgame(gameState);
	}, [gameState]);

	useEffect(() => {
		clobbyRef.current = clobby;
	}, [clobby]);

	useEffect(() => {
		sizexRef.current = sizex;
	}, [sizex]);

	useEffect(() => {
		sizeyRef.current = sizey;
	}, [sizey]);

	useEffect(() => {
		userRef.current = user;
	}, [user]);

	function NotificationBox({notification}) {
		if (notification.length == 0)
			return (<></>);
		return (
		<div className="notification-box">
    		{notification.map((p, index) => (
        	<div key={index} className="notification">
          		{p}
        	</div>
    	))}
		</div>);
	}

	function drawgame(msg) {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const width = sizexRef.current;
		const height = sizeyRef.current;

		ctx.clearRect(0, 0, width, height);

		// background
		ctx.fillStyle = "#111";
		ctx.fillRect(0, 0, width, height);

		if (!msg?.game) return;

		const players = msg.game.alive;
		const cols = 10;
		const rows = 22;

		// layout
		const margin = 20;
		const boardWidth = (width - margin * (players.length + 1)) / players.length;
		const cellSize = Math.min(boardWidth / cols, height / rows);

		ctx.font = "14px Arial";
		ctx.textAlign = "left";
		ctx.textBaseline = "top";

		players.forEach((p, index) => {
			const offsetX = margin + index * (boardWidth + margin);
			const offsetY = margin;

			// draw grid
			for (let y = 0; y < rows; y++) {
				for (let x = 0; x < cols; x++) {
					const val = p.grid[y][x];

					ctx.fillStyle = val ? "#8a5cff" : "#222";
					ctx.fillRect(
						offsetX + x * cellSize,
						offsetY + y * cellSize,
						cellSize - 1,
						cellSize - 1
					);
				}
			}

		// draw active piece (bag[0]) with rotation
		const piece = p.bag?.[0]?.[p.rotation];

		if (piece) {
			ctx.fillStyle = "#00e5ff"; // bright cyan-blue (distinct from grid)

			piece.forEach((row, py) => {
				row.forEach((cell, px) => {
					if (!cell) return; // ignore zeros

					const drawX = offsetX + (p.x + px) * cellSize;
					const drawY = offsetY + (p.y + py) * cellSize;

					// allow drawing above grid (spawn area)
					if (p.y + py < 0) return;

					ctx.fillRect(
						drawX,
						drawY,
						cellSize - 1,
						cellSize - 1
					);
				});
			});
		}

			// border
			ctx.strokeStyle = "#fff";
			ctx.strokeRect(
				offsetX,
				offsetY,
				cols * cellSize,
				rows * cellSize
			);

			// player info
			ctx.fillStyle = "#fff";
			ctx.fillText(`Player: ${p.player}`, offsetX, offsetY + rows * cellSize + 8);
			ctx.fillText(`Debt: ${p.debt}`, offsetX, offsetY + rows * cellSize + 24);
			ctx.fillText(`Time: ${Math.floor(p.time)}`, offsetX, offsetY + rows * cellSize + 40);
			ctx.fillText(`Floor: ${p.floor}`, offsetX, offsetY + rows * cellSize + 56);
			ctx.fillText(`Rotation: ${p.rotation}`, offsetX, offsetY + rows * cellSize + 72);

			// bag preview (next pieces)
			ctx.fillText("Bag:", offsetX, offsetY - 60);

			p.bag.slice(0, 3).forEach((piece, i) => {
				piece[p.rotation].forEach((row, py) => {
					row.forEach((cell, px) => {
						if (cell) {
							ctx.fillRect(
								offsetX + i * cellSize * 4 + px * (cellSize / 2),
								offsetY - 40 + py * (cellSize / 2),
								cellSize / 2,
								cellSize / 2
							);
						}
					});
				});
			});
		});

		// global game info
		ctx.fillStyle = "#fff";
		ctx.fillText(`Status: ${msg.game.status}`, 10, height - 40);
		ctx.fillText(`Speed: ${msg.game.speed}`, 10, height - 24);
		ctx.fillText(`Dead: ${msg.game.dead.join(", ") || "none"}`, 10, height - 8);
	}

	function resizeCanvas() {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const width = window.innerWidth * 0.75;
		const height = window.innerHeight * 0.75;

		canvas.width = width;
		canvas.height = height;

		sizexRef.current = width;
		sizeyRef.current = height;
	}

	useEffect(() => {
		resizeCanvas();
		window.addEventListener("resize", resizeCanvas);
		return () => window.removeEventListener("resize", resizeCanvas);
	}, []);

	async function createLobby() {
		try {
				const res = await fetch(`${apiBase}/lobbies/create`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ lobbyId: lobby, hostId: user })
				});
				if 	(!res.ok) {
					const text = await res.text();
    				throw new Error(`HTTP ${res.status}: ${text}`);
    			}
				const data = await res.json();
				setClobby(data.id);
				setResponse(data);
			}
		catch (error)
		{
			console.log(error);
		}
	}

	async function stateLobby() {
		try {
			const res = await fetch(`${apiBase}/lobbies/checkout`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobbyRef.current, hostId: user })
			});
			if (!res.ok) {
				const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function isinlobby() {
		try {
			const res = await fetch(`${apiBase}/lobbies/checkout`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: "", hostId: user })
			});
			if (!res.ok) {
				const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setLobby(data.id);
			setClobby(data.id);
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function joinLobby() {
		try {
			const res = await fetch(`${apiBase}/lobbies/join`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: lobby, hostId: user  })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setClobby(data.id);
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function joinClickLobby(lobbyid) {
		if (!user)
			return ;
		setLobby(lobbyid);
		try {
			const res = await fetch(`${apiBase}/lobbies/join`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: lobbyid, hostId: user  })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setClobby(data.id);
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	function Lobbyes({ response, setResponse }) {
		if (!response?.all)
			return (<p>No lobbies available</p>);

		return (
			<div id="lobbyes-box">
			{response.all.map((lobbyItem) => (
				<div className="lobby" key={lobbyItem.id} onClick={() => joinClickLobby(lobbyItem.id)}>
					<div><strong>Name:</strong> {lobbyItem.id}</div>
					<div><strong>Host:</strong> {lobbyItem.hostId}</div>
					<div><strong>Players:</strong> {lobbyItem.players.length}</div>
					<div><strong>Spectators:</strong> {lobbyItem.spectators.length}</div>
					<div><strong>Status:</strong> {lobbyItem.status}</div>
				</div>
			))}
			</div>
		);
	}

	async function listLobbies() {
		const res = await fetch(`${apiBase}/lobbies`);
		const data = await res.json();
		setResponse(data);
	}

	async function leaveLobby() {
		try {
			const res = await fetch(`${apiBase}/lobbies/leave`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobby, hostId: user })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setClobby("");
			setGame("");
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function changeSpectator() {
		try {
			const res = await fetch(`${apiBase}/lobbies/change/spectator`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobby, hostId: user })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function changePlayer() {
		try {
			const res = await fetch(`${apiBase}/lobbies/change/player`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobby, hostId: user })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setResponse(data);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function change() {
		if (!response)
			return ;
		if (!response.spectators && !response.players)
			return ;
		if (response.spectators.includes(user))
			changeSpectator();
		else
			changePlayer();
	}

	async function changeRules() {
		try {
			const res = await fetch(`${apiBase}/lobbies/ruleset`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobby, hostId: user, ruleset: Crules })
			});
			if (!res.ok) {
    			const text = await res.text();
    			throw new Error(`HTTP ${res.status}: ${text}`);
    		}
			const data = await res.json();
			setRules(JSON.stringify(data, null, 2));
		}
		catch (error)
		{
			console.log(error);
		}
	}

	async function startGame() {
		try {
			const res = await fetch(`${apiBase}/lobbies/start`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ lobbyId: clobby, hostId: user })
			});
			const data = await res.json();
			setNotification(prev => [...prev, JSON.stringify(data.message)]);
			setTimeout(() => {
				setNotification(prev => prev.slice(1));
			}, 4000);
		}
		catch (error)
		{
			console.log(error);
		}
	}

	
	function UseControlls() {
		const key = useInputEvent();

		useEffect(() => {
    		switch (key) {
    			case "KeyE":
    				ws?.send("E");
    				break;
    			case "KeyQ":
    				ws?.send("Q");
    				break;
    			case "KeyW":
    				ws?.send("W");
    				break;
			}
		}, [ws][key]);
	}

	useEffect(() => {
    	if (!user) return;
	
    	const socket = new WebSocket(`${wsbase}?userId=${user}`);

    	socket.onopen = () => {
      		console.log("WebSocket connected as", user);

			isinlobby();
    	};

		socket.onmessage = (event) => {
			const msg = JSON.parse(event.data);

			if (msg.type == "LOBBYUPDATE")
			{
				if (msg.action == "LEAVE" || msg.action == "LEAVESPECTATOR")
				{
					if (msg.user == user)
					{
						setClobby("")
						listLobbies();
						return ;
					}
				}
				console.log(`${msg.lobby} ${msg.user} ${msg.action}`)
				setNotification(prev => [...prev, `${msg.user} ${msg.action}`]);
				setTimeout(() => {
					setNotification(prev => prev.slice(1));
				}, 4000);
				stateLobby();
			}
			if (msg.type == "GAMESTATE")
			{
				setGame(msg.context);
				setGameState(msg);
				if (heldKeyRef.current) {
					const keyMap = {
						KeyA: "A",
						KeyS: "S",
						KeyD: "D",
					};
					socket.send(keyMap[heldKeyRef.current]);
				}
			}
			if (msg.type == "GAMERESULT")
			{
				setGame("");
				isinlobby();
				setResults(JSON.stringify(msg.results, null, 2));
			}
		};

		socket.onclose = () => console.log("WebSocket disconnected");

		setWs(socket);

		return () => {
			socket.close();
		};
	}, [user]);


	useEffect(() => {
		if (clobby)
			return ;

		listLobbies();

		const intervalId = setInterval(() => {
			listLobbies();
		}, 4000);

		return () => clearInterval(intervalId);
	}, [clobby]);

	return (
		<div>
		{result &&
			<div>
				<h2>Last results:</h2>
				<Res result={result}/>
			</div>
		}
		{!game && (<>
		<NotificationBox notification={notification}/>
		<h1>Lobby Test</h1>

		<Log user={user} setUser={setUser}/>
		<Lob lobby={lobby} setLobby={setLobby}/>
		{user && lobby && !clobby &&
			<div>
				<h2>Create Lobby</h2>
				<button onClick={createLobby}>Create Lobby</button>
				<h2>Join Lobby</h2>
				<button onClick={joinLobby}>Join Lobby</button>
			</div>
		}
		{!clobby && (!user || !lobby) && <div>Set user and lobby to access all lobby functionality.</div> }
		{clobby ?
			<div>
				<h2>Leave Lobby</h2>
				<button onClick={leaveLobby}>Leave Lobby</button>
				<button onClick={startGame}>Start Game</button>
				<button onClick={change}>Change</button>
				<h2>Response</h2>
				<Lobby response={response} setResponse={setResponse}/>
				<h2>Rules stuff</h2>
				<Roulx rules={rules}/>
				<Ruleset Crules={Crules} setCrules={setCrules} changeRules={changeRules}/>
			</div>
		:
			<div>
				<h2>List Lobbies</h2>
				<button onClick={listLobbies}>Refresh List</button>
				{response &&
					<div>
						<h2>Response</h2>
						<Lobbyes response={response} setResponse={setResponse}/>
					</div>
				}
			</div>
		}
		</>)}
		{game &&
			<div>
				<button onClick={leaveLobby}>Leave Lobby</button>
    			<canvas ref={canvasRef} width={Number(sizex)} height={Number(sizey)}/>
				<UseControlls/>
			</div>
		}
		</div>
	);
}
//<Game ws={ws}/>

export default App;
