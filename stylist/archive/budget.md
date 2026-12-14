# AI pilot budget and setup

**Checked December 13, 2026 · USD**  
The current Nail Muse prototype makes no paid AI requests. Its photo landmark detection and styling rules run locally. No customer needs an API account, token purchase or subscription to test it. The current link is owner-only. Decide how to invite testers before a customer pilot.

## Decide what to pay for

| Feature | How to fund it |
| --- | --- |
| Change swatches, fit nails, compare designs and save favorites | Keep these local. They incur no model API charge. |
| Explain a manicure and ring pairing | Request two or three choices in one text call. Send selected preferences, relevant salon notes and approximate measurements. Keep the photo on the device. |
| Edit a customer's photo | Offer this as a separate, opt-in action after they pick a look. Measure both image input and output costs. |
| Rotate a hand in 3D | Budget separately for multi-angle capture, modeling, rendering, testing and development. A generated picture has one viewpoint. |

## Estimate text recommendations

Tokens measure how much material the model processes and returns. The business pays for usage under its API account. Customers can see a simple allowance such as “three styling sessions today.” They do not need to manage tokens or receive your key.

**Illustrative assumption** — One call per consultation, 1,500 uncached input tokens for the prompt, customer choices and design cards, plus 350 billable output tokens for up to three concise recommendations. This is a planning example. Measure actual usage during testing.

Using the [GPT-5.4 mini text rates](https://developers.openai.com/api/docs/models/gpt-5.4-mini) of $0.75 per million input tokens and $4.50 per million output tokens, each example call costs $0.00270.

| Monthly consultations | Input tokens | Output tokens | Text cost, one call each | Text cost, three calls each |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 150,000 | 35,000 | $0.27 | $0.81 |
| 1,000 | 1,500,000 | 350,000 | $2.70 | $8.10 |
| 10,000 | 15,000,000 | 3,500,000 | $27.00 | $81.00 |

The token columns assume one call per consultation. A follow-up that sends the conversation history may cost more than the first call. These figures exclude images, paid tools, hosted storage, hosting, taxes and any regional processing premium. Recheck rates before funding a pilot.

**Image example** — The [OpenAI image pricing guide](https://developers.openai.com/api/docs/guides/image-generation#cost-and-latency) lists $30 per million output tokens for GPT-Image-2.6. A hypothetical 824-token output costs $0.02472. One hundred such outputs would add about $2.47 **for output alone**. Text input, reference images, retries and other model calls add cost. Quality and size change token use. Measure edits on a small, permissioned sample before setting an image allowance.

[Open the adjustable cost calculator](calculator.html) to enter traffic, repeat requests and a measured price per image edit. It runs locally and makes no API calls.

## How to fund a future pilot

1. **Check the launch market first.** Confirm that the business and customers are in [supported locations](https://help.openai.com/en/articles/7947663-chatgpt-and-openai-api-supported-countries-and-territories). Mainland China is absent from the current list. If the service will operate there, choose a provider that supports that market or keep inference local. Do this before buying credits.
2. **Create a separate project for Nail Muse.** Follow the [developer quickstart](https://developers.openai.com/api/docs/quickstart). The OpenAI Developers plugin can help with setup when implementation starts. Business API usage is billed separately from ChatGPT. Check whether the organization already has eligible credits.
3. **Fund only after an integration is ready.** In [API billing](https://platform.openai.com/settings/organization/billing/overview), select the correct organization, add payment details and choose an amount. For a supported, text-only pilot, start with $5 if you have no credits. [Prepaid billing guidance](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing) currently lists $5 as the minimum and $10 as the default. Disable auto-reload during testing. Purchased credits generally expire after one year, with a shorter term in Japan.
4. **Keep the key on the server.** Create a project key and put it in the server's secret manager. Keep it out of the site files, this folder, chat and the customer's browser. The existing static site needs a backend before it can safely make paid requests. See [API key safety](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety).
5. **Set limits in Nail Muse.** For example, allow three paid advice calls per invited tester each day and unlimited local previews. Start with generated photo edits switched off. Reserve estimated cost before calling the provider and reconcile with actual usage. Add a shared daily ceiling, a monthly ceiling and a local fallback. The prepaid balance may update with a delay.
6. **Review after 50 consultations.** Measure tokens, retries, total cost, completed sessions, accepted designs and time spent correcting placement. Divide total spend by the number of completed consultations. Only then decide whether to include advice with bookings, charge per premium preview or offer a membership.

No subscription, purchase or account change was made in preparing these notes.
