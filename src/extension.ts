import * as vscode from 'vscode';
import { TokenCounter } from './tokenCounter';
import { UsageTracker } from './usageTracker';

let usageTracker: UsageTracker;
let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
    console.log('Antigravity Agent Token Tracker is now active!');

    usageTracker = new UsageTracker(context.globalState);

    // Create status bar item
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    context.subscriptions.push(statusBarItem);
    updateStatusBar();
    statusBarItem.show();

    // Command: Chat with Agent
    let chatDisposable = vscode.commands.registerCommand('antigravity.chat', async () => {
        const input = await vscode.window.showInputBox({
            placeHolder: 'Ask something to Antigravity Agent...',
            prompt: 'Enter your message'
        });

        if (!input) {
            return; // User cancelled
        }

        // Simulate processing
        const inputTokens = TokenCounter.count(input);

        // Simulate response (in a real extension, this would call an API)
        const response = `This is a simulated response from Antigravity Agent. You said: "${input}".`;
        const outputTokens = TokenCounter.count(response);

        const totalTokens = inputTokens + outputTokens;

        await usageTracker.addUsage(totalTokens);
        updateStatusBar();

        vscode.window.showInformationMessage(
            `Message sent! Used ${totalTokens} tokens (Input: ${inputTokens}, Output: ${outputTokens}).`
        );
    });

    // Command: Show Stats
    let statsDisposable = vscode.commands.registerCommand('antigravity.showStats', async () => {
        const daily = usageTracker.getDailyUsage();
        const weekly = usageTracker.getWeeklyUsage();

        const message = `Antigravity Agent Token Usage:\n\n` +
                        `Daily Usage: ${daily} tokens\n` +
                        `Weekly Usage: ${weekly} tokens`;

        vscode.window.showInformationMessage(message, { modal: true });
    });

    // Command: Reset Stats
    let resetDisposable = vscode.commands.registerCommand('antigravity.resetStats', async () => {
        const selection = await vscode.window.showWarningMessage(
            'Are you sure you want to reset all token usage stats?',
            'Yes', 'No'
        );

        if (selection === 'Yes') {
            await usageTracker.resetStats();
            updateStatusBar();
            vscode.window.showInformationMessage('Token usage stats have been reset.');
        }
    });

    context.subscriptions.push(chatDisposable);
    context.subscriptions.push(statsDisposable);
    context.subscriptions.push(resetDisposable);
}

function updateStatusBar() {
    const dailyUsage = usageTracker.getDailyUsage();
    statusBarItem.text = `$(pulse) Antigravity: ${dailyUsage} tokens`;
    statusBarItem.tooltip = 'Click to show detailed stats';
    statusBarItem.command = 'antigravity.showStats';
}

export function deactivate() {}
