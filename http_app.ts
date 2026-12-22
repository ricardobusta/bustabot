import * as express from "express";
import {timingSafeEqual} from "node:crypto";
import Bot from "./bot_core/Bot/bot";
import TelegramBot = require("node-telegram-bot-api");

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasValidWebhookSecret(providedSecret: string, expectedSecret: string): boolean {
    if (!providedSecret || !expectedSecret) {
        return false;
    }

    const provided: Buffer = Buffer.from(providedSecret);
    const expected: Buffer = Buffer.from(expectedSecret);
    return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export default function createApp(bots: Bot[], version: string): express.Express {
    const app: express.Express = express();

    app.use(express.json());

    app.get("/", (_req: express.Request, res: express.Response): void => {
        res.status(200).send(version).end();
    });

    bots.forEach((bot: Bot): void => {
        if (!bot.initialized) {
            return;
        }

        app.get(new RegExp(`^/${escapeRegExp(bot.botKey)}$`), (_req: express.Request, res: express.Response): void => {
            res.status(200).send(`${bot.botName} is Working!`).end();
        });

        app.post(new RegExp(`^/bot${escapeRegExp(bot.botKey)}$`), (req: express.Request, res: express.Response): void => {
            if (!hasValidWebhookSecret(req.get("X-Telegram-Bot-Api-Secret-Token"), bot.webhookSecret)) {
                res.status(401).end();
                return;
            }
            bot.HandleTelegramUpdate(req.body as TelegramBot.Update);
            res.status(200).end();
        });
    });

    return app;
}
