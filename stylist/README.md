# Nail Muse | Stylist library

**Start with one appointment.** Pick a look you love, then write down the detail you would change if the customer needed short nails or wanted to wear a favorite ring. That explanation is the most useful part of the example.

This folder is a small wiki. It lives outside the public website files. It can be included in project source, so keep it free of personal photos, names, contact details and secrets. The current app does not read it automatically. You can edit these Markdown files directly or use the same headings in another notes app.

## Where ideas belong

| What you have | Where to put it | How it should influence the stylist |
| --- | --- | --- |
| Salon techniques, reliable color codes, ring pairings and exceptions | [Design cards](designs.md) | Use only artist-approved recipes for real bookings. |
| A choice between two looks and your reason | [Comparison notes](comparisons.md) | Teach the stylist when a small change makes a difference. |
| Something you saw online | [Trend notebook](trends.md) | Record the source, audience, date and a salon-friendly adaptation. |
| A difficult customer request | [Test cases](tests.md) | Keep a few cases separate so you can check future changes fairly. |

## How to teach the stylist

1. **Define your taste.** Finish three sentences. “A Nail Muse look feels ___.” “I would simplify a design when ___.” “I would break that rule when ___.” Start with 5 designs and 5 comparisons. Expand toward 20–30 well-described designs if the first ones prove useful. These are suggested collection goals.
2. **Separate constraints from preferences.** A maximum length, no extensions, a known salon limitation or “no jewelry” takes priority. Taste guides choices within those limits. A trend is optional.
3. **Give the model the right notes for each appointment.** Start with simple tags and filters. Pick a few relevant approved design cards and send their text along with the customer's choices. As the library grows, [semantic retrieval](https://developers.openai.com/api/docs/guides/retrieval) can match related phrases such as “office friendly” and “understated.” Updating a card can change the next recommendation once this connection is built.
4. **Ask for a structured recommendation.** Return the design ID, shade, shape, length, finish, artwork, optional ring pairing, reason, alternative and salon instructions. Check every field against actual options before showing it. Use the existing preview to render the result.
5. **Learn from choices.** Ask which option they prefer, what they changed and how close the finished manicure was. Keep personal preferences separate from general salon advice. Review patterns before changing the library. A save or a click alone cannot tell you whether the manicure looked right in person.

The folder supplies examples and facts at recommendation time. Updating it by itself does not train model weights. For a new OpenAI integration, build around prompts, retrieval and testing. [OpenAI's fine-tuning platform](https://developers.openai.com/api/docs/guides/supervised-fine-tuning) is closed to new users as of December 2026.

## A draft instruction for the future stylist

> Respect the customer's explicit choices, even when a trend points elsewhere. Recommend only combinations the salon can deliver. Offer two distinct looks and an optional third if it adds something useful. Explain how one specific detail changes the effect. If a ring is the focal point, say how the manicure supports it. Skip jewelry entirely when requested. Treat color in a photo as approximate. Ask one short question if two important requests conflict. Avoid suggesting that a skin tone, finger width or hand shape needs correcting.

## First collection session

Pick a neutral, a dark shade, a French tip, a playful pattern and one current trend. For each, record an accurate salon shade and one substitute. Photograph your own swatches under the same neutral light when possible. Store original photos in a separate access-controlled collection and reference them by asset ID. Track permission for private reference, customer display and model use separately. Use links and your own observations for outside inspiration.
