import {expect} from "chai";
import RequestService from "../bot_core/Bot/request_service";
import TelegramService from "../bot_core/Bot/telegram_service";

describe("Telegram webhook configuration", function () {
    it("sends a secret token without logging token-bearing URLs", async function () {
        const request: RequestService = new RequestService();
        let configuredUrl: string;
        let configuredBody: object;
        request.Post = async (url, body, _handle): Promise<void> => {
            configuredUrl = url;
            configuredBody = body;
        };

        const messages: string[] = [];
        const originalLog = console.log;
        console.log = (...args: any[]): void => {
            messages.push(args.join(" "));
        };
        try {
            await new TelegramService(request).SetWebhook(
                "https://example.test",
                "123456:bot-token",
                "independent-webhook-secret"
            );
        } finally {
            console.log = originalLog;
        }

        expect(configuredUrl).to.contain("123456:bot-token");
        expect(configuredBody).to.deep.equal({secret_token: "independent-webhook-secret"});
        expect(messages.join(" ")).not.to.contain("bot-token");
    });
});
