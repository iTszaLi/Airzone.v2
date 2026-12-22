# AI search readiness

No claim is made that any AI service mentions Airzone today; that was not measured.

**Ready:** all text is in the page itself without needing scripts; one topic per page with direct questions and answers; organisation data; English and Arabic linked together; cautious wording that can be quoted safely.

**Crawlers** (`src/pages/robots.txt.ts`): search and answer crawlers from Google, Bing, OpenAI, Anthropic, Perplexity and Apple are allowed. Training crawlers (GPTBot, ClaudeBot, Google-Extended and others) are allowed too. To refuse training only, set `training` to `false`; search visibility is not affected.

**Limits:** Google needs no special file or markup for its AI answers. xAI publishes no official crawler name, so none is listed. FAQ boxes no longer appear in Google results, but the questions still help readers.

**Bing and Copilot:** after launch add the site to Bing Webmaster Tools and submit `/sitemap.xml`. IndexNow can be added then: it needs a key file on the final domain.

**Monthly check:** ask the same ten questions, in English and Arabic, in ChatGPT, Gemini, Copilot and Perplexity (for example "Who can clear customs in Riyadh for a small importer?"). Record date, question, whether Airzone appeared and which page was cited. Keep screenshots.
