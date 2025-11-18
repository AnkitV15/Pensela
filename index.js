const { app, BrowserWindow, ipcMain, screen, globalShortcut } = require("electron");
const os = require("os");
const path = require("path");
const fs = require("fs");
const screenshot = require("screenshot-desktop");

let textModeActive = false;

function createWindow() {
	const board = new BrowserWindow({
		x: Math.min(...screen.getAllDisplays().map((j) => j.workArea.x)),
		y: Math.min(...screen.getAllDisplays().map((j) => j.workArea.y)),
		width:
			Math.max(
				...screen
					.getAllDisplays()
					.map((j) => j.workArea.x + j.workArea.width)
			) - Math.min(...screen.getAllDisplays().map((j) => j.workArea.x)),
		height:
			Math.max(
				...screen
					.getAllDisplays()
					.map((j) => j.workArea.y + j.workArea.height)
			) - Math.min(...screen.getAllDisplays().map((j) => j.workArea.y)),
		enableLargerThanScreen: true,
		webPreferences: {
			nodeIntegration: true,
			devTools: true,
			contextIsolation: false,
		},
		transparent: true,
		frame: false,
		icon: path.join(__dirname, "/assets/Icon-512x512.png"),
	});
	board.setAlwaysOnTop(true, "screen");
	board.loadFile("board.html");
	board.setResizable(false);

	// Start with mouse events ignored by default
	board.setIgnoreMouseEvents(true);

	setTimeout(() => {
		board.setSize(
			Math.max(
				...screen
					.getAllDisplays()
					.map((j) => j.workArea.x + j.workArea.width)
			) - Math.min(...screen.getAllDisplays().map((j) => j.workArea.x)),
			Math.max(
				...screen
					.getAllDisplays()
					.map((j) => j.workArea.y + j.workArea.height)
			) - Math.min(...screen.getAllDisplays().map((j) => j.workArea.y))
		);
		board.setPosition(
			Math.min(...screen.getAllDisplays().map((j) => j.workArea.x)),
			Math.min(...screen.getAllDisplays().map((j) => j.workArea.y))
		);
	}, 10);

	const controller = new BrowserWindow({
		width: Math.floor(
			screen.getPrimaryDisplay().size.width * (1350 / 1920)
		),
		height: Math.floor(
			(((screen.getPrimaryDisplay().size.width * 1350) / 1920) * 1) / 11
		),
		webPreferences: {
			nodeIntegration: true,
			devTools: true,
			contextIsolation: false,
		},
		transparent: true,
		frame: false,
		skipTaskbar: true,
		parent: board,
		icon: "./assets/logo.png",
	});
	controller.setPosition(205, 40);
	controller.setAlwaysOnTop(true, "screen");
	controller.loadFile("controller.html");
	controller.setResizable(false);

	function openPicker(x, y) {
		const picker = new BrowserWindow({
			width: Math.floor(screen.getPrimaryDisplay().size.width / 6),
			height: Math.floor(
				((screen.getPrimaryDisplay().size.width / 6) * 19) / 16
			),
			webPreferences: {
				nodeIntegration: true,
				devTools: true,
				contextIsolation: false,
			},
			transparent: true,
			frame: false,
			skipTaskbar: true,
			parent: board,
			icon: "./assets/logo.png",
		});
		picker.setPosition(x, y);
		picker.setAlwaysOnTop(true, "screen");
		picker.loadFile("picker.html");
		picker.setResizable(false);
	}

	function openBackgroundDialog(x, y) {
		const dialog = new BrowserWindow({
			width: Math.floor(screen.getPrimaryDisplay().size.width / 6),
			height: Math.floor(
				((screen.getPrimaryDisplay().size.width / 6) * 11) / 8
			),
			webPreferences: {
				nodeIntegration: true,
				devTools: true,
				contextIsolation: false,
			},
			transparent: true,
			frame: false,
			skipTaskbar: true,
			parent: board,
			icon: "./assets/logo.png",
		});
		dialog.setPosition(x, y);
		dialog.setAlwaysOnTop(true, "screen");
		dialog.loadFile("background.html");
		dialog.setResizable(false);
	}

	controller.on("closed", () => {
		if (process.platform !== "darwin") {
			app.quit();
		}
	});

	board.on("closed", () => {
		if (process.platform !== "darwin") {
			app.quit();
		}
	});

	// Right-click handler
	ipcMain.on('right-click-to-mouse-mode', () => {
		textModeActive = false;
		controller.webContents.send("set-tool-from-shortcut", "mouse");
	});

	ipcMain.on("resetBoard", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("resetBoard");
	});
	ipcMain.on("eraserMode", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("eraserMode");
	});
	ipcMain.on("setMode", (e, arg) => {
		if (arg === 'mouse') {
			textModeActive = false;
			board.setIgnoreMouseEvents(true);
		} else {
			board.setIgnoreMouseEvents(false);
		}
		board.webContents.send("setMode", arg);
	});

	ipcMain.on("textMode", () => {
		textModeActive = true;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("textMode");
	});

	ipcMain.on("colSelect", (e, arg) => {
		board.webContents.send("colSelectFill", arg);
		board.webContents.send("colSelectStroke", arg);
	});
	ipcMain.on("colSelectFill", (e, arg) => {
		board.webContents.send("colSelectFill", arg);
	});
	ipcMain.on("customColor", (e, arg) =>
		openPicker(
			controller.getPosition()[0] +
			arg -
			Math.floor(screen.getPrimaryDisplay().size.width / 12),
			controller.getPosition()[1] + controller.getSize()[1] + 10
		)
	);
	ipcMain.on("colSubmit", (e, arg) => {
		controller.webContents.send("colSubmit", arg);
	});

	ipcMain.on("drawPolygon", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawPolygon");
	});
	ipcMain.on("drawLine", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawLine");
	});
	ipcMain.on("drawSquare", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawSquare");
	});
	ipcMain.on("drawCircle", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawCircle");
	});
	ipcMain.on("drawTriangle", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawTriangle");
	});

	ipcMain.on("drawTick", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawTick");
	});
	ipcMain.on("drawCross", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawCross");
	});
	ipcMain.on("drawStar", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawStar");
	});
	ipcMain.on("drawFreehand", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("drawFreehand");
	});

	ipcMain.on("dragMode", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("setMode", "drag");
		board.webContents.send("dragMode");
	});

	ipcMain.on("hideBoard", () => {
		board.hide();
		controller.setAlwaysOnTop(true, "screen");
	});
	ipcMain.on("showBoard", () => {
		board.show();
		controller.hide();
		controller.show();
	});

	ipcMain.on("minimizeWin", () => {
		board.show();
		controller.hide();
		controller.show();
		board.minimize();
	});
	ipcMain.on("closeWin", () => {
		board.close();
	});

	ipcMain.on("bgSelect", (e, arg) =>
		openBackgroundDialog(
			controller.getPosition()[0] +
			arg -
			Math.floor(screen.getPrimaryDisplay().size.width / 12),
			controller.getPosition()[1] + controller.getSize()[1] + 10
		)
	);
	ipcMain.on("bgUpdate", (e, arg) =>
		controller.webContents.send("bgUpdate", arg)
	);
	ipcMain.on("bgSubmit", (e, arg) => {
		board.webContents.send("bgSelect", arg);
		board.focus();
	});

	ipcMain.on("clearBoard", () => board.webContents.send("clearBoard"));

	ipcMain.on("laserCursor", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("setMode", "laser");
		board.webContents.send("laserCursor");
	});

	ipcMain.on("undo", () => board.webContents.send("undo"));
	ipcMain.on("redo", () => board.webContents.send("redo"));

	ipcMain.on("screenshot", () => {
		let d = new Date();
		let screenshotPath = path.join(app.getPath("pictures"), "Pensela");
		if (!fs.existsSync(screenshotPath)) {
			fs.mkdirSync(screenshotPath, { recursive: true });
		}
		screenshot.listDisplays().then((displays) => {
			for (i in displays) {
				screenshot({
					screen: displays[i].id,
					filename:
						path.join(screenshotPath, "Screenshot ") +
						("0" + d.getDate()).slice(-2) +
						"-" +
						("0" + (d.getMonth() + 1)).slice(-2) +
						"-" +
						d.getFullYear() +
						" " +
						d.getHours() +
						"-" +
						d.getMinutes() +
						"-" +
						d.getSeconds() +
						"-" +
						"Display" +
						i +
						".png",
				});
			}
		});
		board.webContents.send("screenshot");
	});

	ipcMain.on("strokeIncrease", () =>
		board.webContents.send("strokeIncrease")
	);
	ipcMain.on("strokeDecrease", () =>
		board.webContents.send("strokeDecrease")
	);

	ipcMain.on("arrowSingle", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("arrowSingle")
	});
	ipcMain.on("arrowDouble", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("arrowDouble")
	});

	ipcMain.on("highlighter", () => {
		textModeActive = false;
		board.setIgnoreMouseEvents(false);
		board.webContents.send("highlighter");
	});

	if (os.platform() == "win32") {
		setTimeout(() => {
			board.minimize();
			board.restore();
			board.hide();
			board.show();
			controller.hide();
			controller.show();
		}, 1000);
	}

	globalShortcut.register("T", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "text");
		}
	});

	globalShortcut.register("Q", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "pen");
		}
	});

	globalShortcut.register("E", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "eraser");
		}
	});

	globalShortcut.register("C", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "mouse");
		}
	});

	globalShortcut.register("H", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "hide");
		}
	});

	globalShortcut.register("X", () => {
		if (!textModeActive) {
			controller.webContents.send("set-tool-from-shortcut", "clear");
		}
	});

	globalShortcut.register("CommandOrControl+Q", () => {
		textModeActive = false;
		controller.webContents.send("set-tool-from-shortcut", "mouse");
	});
}

app.commandLine.appendSwitch("enable-transparent-visuals");
app.disableHardwareAcceleration();

app.on("will-quit", () => {
	globalShortcut.unregisterAll();
});

app.whenReady().then(() => {
	os.platform() == "linux" ? setTimeout(createWindow, 1000) : createWindow();
});

app.on("activate", () => {
	if (BrowserWindow.getAllWindows().length === 0) {
		createWindow();
	}
});