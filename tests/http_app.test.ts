import {expect} from "chai";
import * as http from "node:http";
import {AddressInfo} from "node:net";
import Bot from "../bot_core/Bot/bot";
import createApp from "../http_app";

function requestStatus(server: http.Server, path: string, method: string, headers: Record<string, string> = {}): Promise<number> {
    const address: AddressInfo = server.address() as AddressInfo;
    return new Promise<number>((resolve, reject) => {
        const req: http.ClientRequest = http.request({
            hostname: "127.0.0.1",
            port: address.port,
            path,
            method,
            headers
        }, (res: http.IncomingMessage) => {
            res.resume();
            resolve(res.statusCode);
        });
        req.on("error", reject);
        req.end();
    });
}

describe("HTTP app routes", function () {
    it("matches webhook tokens literally, including their colon", async function () {
        const bot: Bot = new Bot("test", [], null, "1.0.0");
        bot.initialized = true;
        bot.botKey = "123456:Token_ABC";
        bot.botName = "@testbot";
        bot.webhookSecret = "webhook-secret";
        let acceptedUpdates: number = 0;
        bot.HandleTelegramUpdate = (): void => {
            acceptedUpdates++;
        };

        const server: http.Server = http.createServer(createApp([bot], "1.0.0"));
        await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
        try {
            expect(await requestStatus(server, `/bot${bot.botKey}`, "POST", {
                "X-Telegram-Bot-Api-Secret-Token": bot.webhookSecret
            })).to.equal(200);
            expect(await requestStatus(server, `/bot${bot.botKey}`, "POST")).to.equal(401);
            expect(await requestStatus(server, `/bot123456:other-token`, "POST")).to.equal(404);
            expect(await requestStatus(server, `/${bot.botKey}`, "GET")).to.equal(200);
            expect(acceptedUpdates).to.equal(1);
        } finally {
            await new Promise<void>((resolve, reject) => {
                server.close((error) => error ? reject(error) : resolve());
            });
        }
    });
});
