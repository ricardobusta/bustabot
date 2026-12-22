import {expect} from "chai";
import Benedict from "../bustabot/bustabot_commands/benedict";
import Rpg from "../bustabot/bustabot_commands/rpg";
import {BotCommandContext} from "../bot_core/Bot/bot_command";
import TelegramService from "../bot_core/Bot/telegram_service";

describe("Telegram HTML escaping", function () {
    it("escapes all HTML-sensitive characters", function () {
        const sent: string[] = [];
        const telegram: TelegramService = new TelegramService(null);
        telegram.SendMessage = (_botKey, _chatId, _replyId, text) => sent.push(text);
        const command = new Benedict(telegram);

        command.Execute({
            botKey: "token",
            commandKey: "benedict",
            params: [],
            data: null,
            message: {
                from: {first_name: `<b>"A&B"</b>`},
                chat: {id: 1},
                message_id: 1
            }
        } as BotCommandContext);

        expect(sent[0]).to.contain("&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;");
    });

    it("escapes player names in both RPG formats", async function () {
        const sent: string[] = [];
        const telegram: TelegramService = new TelegramService(null);
        telegram.SendMessage = (_botKey, _chatId, _replyId, text) => sent.push(text);
        const command = new Rpg(telegram);
        const message = {
            from: {id: 1, first_name: "<b>player</b>"},
            chat: {id: 1},
            message_id: 1
        };

        await command.Execute({
            botKey: "token",
            commandKey: "rpg",
            params: [],
            data: null,
            message
        } as BotCommandContext);
        await command.Execute({
            botKey: "token",
            commandKey: "rpgv1",
            params: [],
            data: null,
            message
        } as BotCommandContext);

        expect(sent).to.have.length(2);
        sent.forEach((text) => expect(text).to.contain("&lt;b&gt;player&lt;/b&gt;"));
        sent.forEach((text) => expect(text).not.to.contain("<b>player</b>"));
    });
});
