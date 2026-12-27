"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const path = __importStar(require("path"));
const vscode = __importStar(require("vscode"));
const DEBOUNCE_MS = 2000;
const HEARTBEAT_MS = 30000;
// Never emit presence when editing secret or sensitive files.
const SENSITIVE_FILE_PATTERNS = [
    /^\.env(\..+)?$/i,
    /\.(pem|key|p12|pfx|crt|cer|jks)$/i,
    /^(id_rsa|id_ed25519|credentials|secrets)(\..+)?$/i,
];
const IGNORED_SCHEMES = new Set(["output", "vscode", "vscode-userdata", "git", "debug", "walkThrough"]);
function isSensitiveFile(filePath) {
    const base = path.basename(filePath);
    return SENSITIVE_FILE_PATTERNS.some((pattern) => pattern.test(base));
}
function getWorkspaceLabel(editor, privateWorkspaces, hideWorkspaceName) {
    if (hideWorkspaceName)
        return "a private project";
    const folder = vscode.workspace.getWorkspaceFolder(editor.document.uri) ??
        vscode.workspace.workspaceFolders?.[0];
    const rawName = folder?.name?.trim() || "workspace";
    const isPrivate = privateWorkspaces.some((entry) => entry.trim().toLowerCase() === rawName.toLowerCase());
    return isPrivate ? "a private project" : rawName;
}
function activate(context) {
    const output = vscode.window.createOutputChannel("Live Presence");
    let debounceTimer;
    let heartbeatTimer;
    const sendHeartbeat = async () => {
        if (!vscode.window.state.focused)
            return;
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        const doc = editor.document;
        if (doc.isUntitled || IGNORED_SCHEMES.has(doc.uri.scheme))
            return;
        if (isSensitiveFile(doc.uri.fsPath))
            return;
        const config = vscode.workspace.getConfiguration("livePresence");
        const endpointUrl = config.get("endpointUrl", "").trim();
        const apiSecret = config.get("apiSecret", "").trim();
        const privateWorkspaces = config.get("privateWorkspaces", []);
        const hideWorkspaceName = config.get("hideWorkspaceName", false);
        if (!endpointUrl || !apiSecret)
            return;
        // Privacy: ONLY send root workspace folder name (or masked label) and languageId.
        const payload = {
            workspace: getWorkspaceLabel(editor, privateWorkspaces, hideWorkspaceName),
            language: doc.languageId || "text",
        };
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);
            const response = await fetch(endpointUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiSecret}`,
                },
                body: JSON.stringify(payload),
                signal: controller.signal,
            }).finally(() => clearTimeout(timeout));
            if (!response.ok) {
                output.appendLine(`[${new Date().toISOString()}] Heartbeat rejected (${response.status})`);
            }
        }
        catch (err) {
            // Fail silently — never show intrusive popups in the editor.
            output.appendLine(`[${new Date().toISOString()}] Heartbeat skipped: ${err instanceof Error ? err.message : String(err)}`);
        }
    };
    const scheduleDebouncedHeartbeat = () => {
        if (debounceTimer)
            clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            void sendHeartbeat();
        }, DEBOUNCE_MS);
    };
    const editorSub = vscode.window.onDidChangeActiveTextEditor(() => {
        scheduleDebouncedHeartbeat();
    });
    const focusSub = vscode.window.onDidChangeWindowState((state) => {
        if (state.focused) {
            scheduleDebouncedHeartbeat();
        }
    });
    heartbeatTimer = setInterval(() => {
        void sendHeartbeat();
    }, HEARTBEAT_MS);
    // Send initial heartbeat if VS Code starts focused on an editor.
    scheduleDebouncedHeartbeat();
    context.subscriptions.push(output, editorSub, focusSub, {
        dispose: () => {
            if (debounceTimer)
                clearTimeout(debounceTimer);
            if (heartbeatTimer)
                clearInterval(heartbeatTimer);
        },
    });
}
function deactivate() {
    // All timers and subscriptions are cleaned up via context.subscriptions.
}
